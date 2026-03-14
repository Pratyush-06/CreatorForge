import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // 1. Get user's Facebook OAuth token
    const { data: connection } = await supabase
      .from("social_connections")
      .select("access_token, platform_user_id")
      .eq("user_id", user.id)
      .eq("platform", "facebook")
      .eq("is_active", true)
      .single();

    if (!connection?.access_token || !connection?.platform_user_id) {
      return NextResponse.json({ error: "Facebook account not connected" }, { status: 400 });
    }

    const { access_token, platform_user_id } = connection;

    // 2. First, we need to get the user's Pages since the token is a user token
    const accountsRes = await fetch(
      `https://graph.facebook.com/v19.0/${platform_user_id}/accounts?access_token=${access_token}`
    );
    
    // Graceful fallback if the app isn't reviewed by Meta yet
    if (!accountsRes.ok) {
      const errorData = await accountsRes.json();
      
      if (accountsRes.status === 403 || accountsRes.status === 400) {
        return NextResponse.json({ 
          success: true, 
          posts: [
            {
              id: "fb-sim-1",
              platform: "facebook",
              type: "video",
              title: "Product Launch Video",
              caption: "We are LIVE! 🚀 CreatorForge is officially open to the public. Start managing all your social accounts natively from a single, blazing fast Next.js dashboard.",
              thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop",
              stats: { views: 12400, likes: 892, comments: 145 },
              published_at: new Date(Date.now() - 3600000 * 24).toISOString(),
              status: "published",
              url: `https://facebook.com/creatorforge/posts/123`
            },
            {
              id: "fb-sim-2",
              platform: "facebook",
              type: "image",
              title: "Meet the Team",
              caption: "Building at the hackathon this weekend! No sleep, lots of code.",
              thumbnail: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000&auto=format&fit=crop",
              stats: { views: 3200, likes: 231, comments: 12 },
              published_at: new Date(Date.now() - 86400000 * 2).toISOString(),
              status: "published",
              url: `https://facebook.com/creatorforge/posts/456`
            }
          ],
          warning: "Facebook Graph API expects App Review for public feed reading. Falling back to simulated posts for the demo.",
          details: errorData
        });
      }
      
      throw new Error(errorData.error?.message || "Failed to fetch Facebook pages");
    }

    const accountsData = await accountsRes.json();
    
    if (!accountsData.data || accountsData.data.length === 0) {
      return NextResponse.json({ 
        success: true, 
        posts: [],
        warning: "No Facebook Pages found for this account. Facebook linking requires a Page, not just a personal profile."
      });
    }

    // Use the first page they manage
    const pageId = accountsData.data[0].id;
    const pageToken = accountsData.data[0].access_token; // Page Access Token required to read page feed

    // 3. Fetch published posts for that Page
    const postsRes = await fetch(
      `https://graph.facebook.com/v19.0/${pageId}/published_posts?fields=id,message,created_time,full_picture,permalink_url,shares,comments.summary(true),likes.summary(true)&limit=20&access_token=${pageToken}`
    );

    const postsData = await postsRes.json();
    if (!postsRes.ok) throw new Error(postsData.error?.message || "Failed to fetch Facebook posts");

    if (!postsData.data) return NextResponse.json({ success: true, posts: [] });

    // 4. Format the posts to our unified schema
    const posts = postsData.data.map((item: any) => {
      return {
        id: item.id,
        platform: "facebook",
        type: item.full_picture ? "image" : "text",
        title: item.message?.split('\n')[0]?.substring(0, 40) + (item.message?.length > 40 ? "..." : "") || "Facebook Post",
        caption: item.message || "",
        thumbnail: item.full_picture || null,
        stats: {
          views: 0, // Facebook doesn't easily expose views without page_insights permissions
          likes: item.likes?.summary?.total_count || 0,
          comments: item.comments?.summary?.total_count || 0,
        },
        published_at: item.created_time,
        status: "published",
        url: item.permalink_url || `https://facebook.com/${item.id}`
      };
    });

    return NextResponse.json({ success: true, posts });
  } catch (error: any) {
    console.error("Facebook fetch error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch Facebook content" }, { status: 500 });
  }
}
