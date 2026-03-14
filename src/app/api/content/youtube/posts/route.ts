import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // 1. Get user's Google OAuth token from the database
    const { data: connection, error: connError } = await supabase
      .from("social_connections")
      .select("access_token")
      .eq("user_id", user.id)
      .eq("platform", "youtube")
      .eq("is_active", true)
      .single();

    if (connError || !connection?.access_token) {
      return NextResponse.json({ error: "YouTube account not connected" }, { status: 400 });
    }

    const accessToken = connection.access_token;

    // 2. Fetch the user's channel ID
    const channelRes = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    
    const channelData = await channelRes.json();
    if (!channelRes.ok) throw new Error(channelData.error?.message || "Failed to fetch channel");
    if (!channelData.items || channelData.items.length === 0) {
      return NextResponse.json({ success: true, posts: [] }); // No channel
    }

    const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

    // 3. Fetch videos from the "uploads" playlist
    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails,status&playlistId=${uploadsPlaylistId}&maxResults=20`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    
    const videosData = await videosRes.json();
    if (!videosRes.ok) throw new Error(videosData.error?.message || "Failed to fetch videos");
    if (!videosData.items) return NextResponse.json({ success: true, posts: [] });

    // 4. Fetch the view counts/likes for these specific videos
    const videoIds = videosData.items.map((item: any) => item.contentDetails.videoId).join(",");
    let statsMap: Record<string, any> = {};
    
    if (videoIds) {
      const statsRes = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoIds}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        statsData.items?.forEach((v: any) => {
          statsMap[v.id] = v.statistics;
        });
      }
    }

    // 5. Format the posts to our unified schema
    const posts = videosData.items.map((item: any) => {
      const videoId = item.contentDetails.videoId;
      const snippet = item.snippet;
      const stats = statsMap[videoId] || {};

      return {
        id: videoId,
        platform: "youtube",
        type: "video",
        title: snippet.title,
        caption: snippet.description,
        thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url,
        stats: {
          views: parseInt(stats.viewCount || "0"),
          likes: parseInt(stats.likeCount || "0"),
          comments: parseInt(stats.commentCount || "0"),
        },
        published_at: snippet.publishedAt,
        status: item.status?.privacyStatus === "public" ? "published" : "draft",
        url: `https://youtube.com/watch?v=${videoId}`
      };
    });

    return NextResponse.json({ success: true, posts });
  } catch (error: any) {
    console.error("YouTube fetch error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch YouTube content" }, { status: 500 });
  }
}
