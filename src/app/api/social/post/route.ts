import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  postToMultiplePlatforms,
  type PostContent,
} from "@/lib/social/posting";

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { platforms, content } = body as {
      platforms: string[];
      content: PostContent;
    };

    if (!platforms || platforms.length === 0) {
      return NextResponse.json(
        { error: "No platforms specified" },
        { status: 400 }
      );
    }

    if (!content || !content.text) {
      return NextResponse.json(
        { error: "Post content is required" },
        { status: 400 }
      );
    }

    // Get connected accounts for the user
    const { data: connections, error: connectionsError } = await supabase
      .from("social_connections")
      .select("platform, access_token, platform_user_id")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .in("platform", platforms);

    if (connectionsError) {
      throw connectionsError;
    }

    // Build connections map
    const connectionsMap = new Map(
      connections?.map((conn) => [
        conn.platform,
        {
          accessToken: conn.access_token,
          userId: conn.platform_user_id,
        },
      ]) || []
    );

    // Post to all selected platforms
    const results = await postToMultiplePlatforms(
      platforms,
      content,
      connectionsMap
    );

    // Store post records in database
    const postRecords = results
      .filter((r) => r.success)
      .map((r) => ({
        user_id: user.id,
        platform: r.platform,
        platform_post_id: r.postId,
        content: content.text,
        media_urls: content.media?.map((m) => m.url) || [],
        post_url: r.postUrl,
        status: "published",
        published_at: new Date().toISOString(),
      }));

    if (postRecords.length > 0) {
      const { error: insertError } = await supabase
        .from("posts")
        .insert(postRecords);

      if (insertError) {
        console.error("Error storing post records:", insertError);
        // Don't fail the request if storage fails
      }
    }

    return NextResponse.json({
      success: true,
      results,
      posted: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
    });
  } catch (error: any) {
    console.error("Post API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to post" },
      { status: 500 }
    );
  }
}
