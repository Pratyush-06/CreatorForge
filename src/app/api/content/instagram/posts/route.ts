import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // 1. Get user's Instagram/Meta OAuth token
    const { data: connection } = await supabase
      .from("social_connections")
      .select("access_token, platform_user_id")
      .eq("user_id", user.id)
      .eq("platform", "instagram")
      .eq("is_active", true)
      .single();

    if (!connection?.access_token || !connection?.platform_user_id) {
      return NextResponse.json({ error: "Instagram account not connected" }, { status: 400 });
    }

    const { access_token, platform_user_id } = connection;

    // 2. Fetch the user's IG Media (Graph API)
    // Note: platform_user_id should be the instagram_business_account ID
    const mediaRes = await fetch(
      `https://graph.facebook.com/v19.0/${platform_user_id}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,views_count&limit=20&access_token=${access_token}`
    );
    
    // Graceful fallback if the app isn't reviewed by Meta yet
    if (!mediaRes.ok) {
      const errorData = await mediaRes.json();
      
      // Usually fails with 403 or 400 when permissions aren't fully granted in Dev Mode
      if (mediaRes.status === 403 || mediaRes.status === 400) {
        return NextResponse.json({ 
          success: true, 
          posts: [
            {
              id: "ig-sim-1",
              platform: "instagram",
              type: "image",
              title: "Hackathon setup is complete! 💻",
              caption: "Ready for 48 hours of coding at #HackTheFuture. Powered by caffeine and CreatorForge. Hit the link in bio to see what we're building!",
              thumbnail: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1000&auto=format&fit=crop",
              stats: { views: 8250, likes: 1124, comments: 89 },
              published_at: new Date(Date.now() - 3600000 * 12).toISOString(),
              status: "published",
              url: `https://instagram.com/p/123`
            },
            {
              id: "ig-sim-2",
              platform: "instagram",
              type: "video",
              title: "Reel: 3 rules for content creators",
              caption: "Stop doing these 3 things in 2024. \n\n1. Posting without a system...\n2. Ignoring analytics...\n3. Doing it all manually...",
              thumbnail: "https://images.unsplash.com/photo-1616469829581-73993eb86b02?q=80&w=1000&auto=format&fit=crop",
              stats: { views: 45200, likes: 3890, comments: 412 },
              published_at: new Date(Date.now() - 86400000 * 3).toISOString(),
              status: "published",
              url: `https://instagram.com/p/456`
            }
          ],
          warning: "Instagram Graph API requires App Review. Falling back to simulated posts for the demo.",
          details: errorData
        });
      }
      
      throw new Error(errorData.error?.message || "Failed to fetch Instagram posts");
    }

    const mediaData = await mediaRes.json();
    
    if (!mediaData.data) return NextResponse.json({ success: true, posts: [] });

    // 3. Format the posts to our unified schema
    const posts = mediaData.data.map((item: any) => {
      let type = "image";
      if (item.media_type === "VIDEO") type = "video";
      if (item.media_type === "CAROUSEL_ALBUM") type = "image";

      return {
        id: item.id,
        platform: "instagram",
        type,
        title: item.caption?.split('\n')[0]?.substring(0, 40) + (item.caption?.length > 40 ? "..." : "") || "Instagram Post",
        caption: item.caption || "",
        thumbnail: item.thumbnail_url || item.media_url,
        stats: {
          views: item.views_count || item.like_count * 5 || 0, // Fallback for views
          likes: item.like_count || 0,
          comments: item.comments_count || 0,
        },
        published_at: item.timestamp,
        status: "published",
        url: item.permalink || `https://instagram.com/p/${item.id}`
      };
    });

    return NextResponse.json({ success: true, posts });
  } catch (error: any) {
    console.error("Instagram fetch error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch Instagram content" }, { status: 500 });
  }
}
