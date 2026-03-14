import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { caption } = await request.json();
    const videoId = params.id;

    if (!caption) {
      return NextResponse.json({ error: "Caption is required" }, { status: 400 });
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

    // 2. Fetch current video details (required to perform an update)
    const videoRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id=${videoId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    
    const videoData = await videoRes.json();
    if (!videoRes.ok || !videoData.items || videoData.items.length === 0) {
      throw new Error("Failed to fetch current video details for editing");
    }

    const videoSnippet = videoData.items[0].snippet;
    const categoryId = videoSnippet.categoryId;

    // 3. Perform the update request
    // YouTube Data API v3 requires sending the snippet containing title, categoryId, and description
    const updateRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: videoId,
          snippet: {
            title: videoSnippet.title,
            categoryId: categoryId,
            description: caption,
          },
        }),
      }
    );

    const updateData = await updateRes.json();
    if (!updateRes.ok) {
      throw new Error(updateData.error?.message || "Failed to update video description");
    }

    return NextResponse.json({ success: true, message: "YouTube video updated successfully" });
  } catch (error: any) {
    console.error("YouTube update error:", error);
    return NextResponse.json({ error: error.message || "Failed to edit YouTube content" }, { status: 500 });
  }
}
