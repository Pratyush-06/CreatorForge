import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const videoId = params.id;

    // 1. Get user's Google OAuth token
    const { data: connection } = await supabase
      .from("social_connections")
      .select("access_token")
      .eq("user_id", user.id)
      .eq("platform", "youtube")
      .eq("is_active", true)
      .single();

    if (!connection?.access_token) {
      return NextResponse.json({ error: "YouTube account not connected" }, { status: 400 });
    }

    const accessToken = connection.access_token;

    // 2. Fetch comments threading
    const commentsRes = await fetch(
      `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet,replies&videoId=${videoId}&maxResults=50&order=relevance`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    
    const commentsData = await commentsRes.json();
    if (!commentsRes.ok) {
      // If comments are disabled, the API returns a specific error
      if (commentsData.error?.errors?.[0]?.reason === "commentsDisabled") {
        return NextResponse.json({ success: true, comments: [] });
      }
      throw new Error(commentsData.error?.message || "Failed to fetch comments");
    }

    if (!commentsData.items) return NextResponse.json({ success: true, comments: [] });

    // 3. Format the comments
    const comments = commentsData.items.map((item: any) => {
      const topLevel = item.snippet.topLevelComment.snippet;
      return {
        id: item.id, // Thread ID
        author: topLevel.authorDisplayName,
        author_avatar: topLevel.authorProfileImageUrl,
        content: topLevel.textDisplay,
        published_at: topLevel.publishedAt,
        likes: topLevel.likeCount,
        reply_count: item.snippet.totalReplyCount,
        viewer_rating: topLevel.viewerRating, // like/dislike/none
        replies: item.replies?.comments?.map((reply: any) => ({
          id: reply.id,
          author: reply.snippet.authorDisplayName,
          author_avatar: reply.snippet.authorProfileImageUrl,
          content: reply.snippet.textDisplay,
          published_at: reply.snippet.publishedAt,
          likes: reply.snippet.likeCount,
        })) || []
      };
    });

    return NextResponse.json({ success: true, comments });
  } catch (error: any) {
    console.error("YouTube comments fetch error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch YouTube comments" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { content, threadId } = await request.json();
    const videoId = params.id;

    if (!content) {
      return NextResponse.json({ error: "Comment content is required" }, { status: 400 });
    }

    // 1. Get user's Google OAuth token
    const { data: connection } = await supabase
      .from("social_connections")
      .select("access_token")
      .eq("user_id", user.id)
      .eq("platform", "youtube")
      .eq("is_active", true)
      .single();

    if (!connection?.access_token) {
      return NextResponse.json({ error: "YouTube account not connected" }, { status: 400 });
    }

    const accessToken = connection.access_token;

    // 2. Post the comment
    let targetUrl = "";
    let body = {};

    if (threadId) {
      // Replying to an existing comment
      targetUrl = `https://www.googleapis.com/youtube/v3/comments?part=snippet`;
      body = {
        snippet: {
          parentId: threadId,
          textOriginal: content
        }
      };
    } else {
      // Top level comment on video
      targetUrl = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet`;
      body = {
        snippet: {
          videoId: videoId,
          topLevelComment: {
            snippet: {
              textOriginal: content
            }
          }
        }
      };
    }

    const postRes = await fetch(targetUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const postData = await postRes.json();
    if (!postRes.ok) throw new Error(postData.error?.message || "Failed to post comment");

    return NextResponse.json({ success: true, message: "Comment posted successfully" });
  } catch (error: any) {
    console.error("YouTube comment post error:", error);
    return NextResponse.json({ error: error.message || "Failed to post YouTube comment" }, { status: 500 });
  }
}
