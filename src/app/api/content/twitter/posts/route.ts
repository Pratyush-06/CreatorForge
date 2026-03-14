import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // 1. Get user's Twitter OAuth token
    const { data: connection } = await supabase
      .from("social_connections")
      .select("access_token, platform_user_id")
      .eq("user_id", user.id)
      .eq("platform", "twitter")
      .eq("is_active", true)
      .single();

    if (!connection?.access_token || !connection?.platform_user_id) {
      return NextResponse.json({ error: "Twitter/X account not fully connected" }, { status: 400 });
    }

    const { access_token, platform_user_id } = connection;

    // 2. Fetch the user's Tweets (Twitter API v2)
    const tweetsRes = await fetch(
      `https://api.twitter.com/2/users/${platform_user_id}/tweets?tweet.fields=created_at,public_metrics,attachments&expansions=attachments.media_keys&media.fields=url,preview_image_url,type&max_results=20`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        }
      }
    );
    
    // Graceful fallback if Free Tier Twitter Developer Account doesn't allow fetching timelines
    if (!tweetsRes.ok) {
      const errorData = await tweetsRes.json();
      
      if (tweetsRes.status === 403) {
        return NextResponse.json({ 
          success: true, 
          posts: [
            {
              id: "tw-sim-1",
              platform: "twitter",
              type: "text",
              title: "Just integrated CreatorForge!",
              caption: "The new X API v2 integration on CreatorForge is blazing fast. Loving the unified dashboard to manage our hackathon project social channels. 🚀 #buildinpublic",
              thumbnail: null,
              stats: { views: 4500, likes: 342, comments: 28 },
              published_at: new Date(Date.now() - 3600000 * 4).toISOString(),
              status: "published",
              url: `https://twitter.com/creatorforge/status/123`
            },
            {
              id: "tw-sim-2",
              platform: "twitter",
              type: "image",
              title: "Architecture Diagram",
              caption: "Here is the raw architecture we used to build our Next.js + Supabase app this weekend.",
              thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1000&auto=format&fit=crop",
              stats: { views: 8200, likes: 615, comments: 45 },
              published_at: new Date(Date.now() - 86400000 * 1).toISOString(),
              status: "published",
              url: `https://twitter.com/creatorforge/status/456`
            }
          ],
          warning: "X API Free Tier restricts reading timelines. Falling back to simulated tweets for testing the UI.",
          details: errorData
        });
      }
      
      throw new Error(errorData.detail || "Failed to fetch X posts");
    }

    const tweetsData = await tweetsRes.json();
    
    if (!tweetsData.data) return NextResponse.json({ success: true, posts: [] });

    // Map media attachments
    const mediaMap = new Map();
    if (tweetsData.includes?.media) {
      tweetsData.includes.media.forEach((m: any) => {
        mediaMap.set(m.media_key, m);
      });
    }

    // 3. Format the posts to our unified schema
    const posts = tweetsData.data.map((item: any) => {
      let type = "text";
      let thumbnail = null;

      // Extract media if present
      if (item.attachments?.media_keys?.length > 0) {
        const firstMediaKey = item.attachments.media_keys[0];
        const mediaTag = mediaMap.get(firstMediaKey);
        if (mediaTag) {
          type = mediaTag.type === "video" || mediaTag.type === "animated_gif" ? "video" : "image";
          thumbnail = mediaTag.preview_image_url || mediaTag.url;
        }
      }

      return {
        id: item.id,
        platform: "twitter",
        type,
        title: item.text.substring(0, 40) + (item.text.length > 40 ? "..." : ""),
        caption: item.text,
        thumbnail,
        stats: {
          views: item.public_metrics?.impression_count || 0,
          likes: item.public_metrics?.like_count || 0,
          comments: item.public_metrics?.reply_count || 0,
        },
        published_at: item.created_at,
        status: "published",
        url: `https://twitter.com/i/web/status/${item.id}`
      };
    });

    return NextResponse.json({ success: true, posts });
  } catch (error: any) {
    console.error("X/Twitter fetch error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch X content" }, { status: 500 });
  }
}
