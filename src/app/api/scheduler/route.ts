import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET - Fetch all scheduled posts
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { data: scheduledPosts, error } = await supabase
      .from("scheduled_posts")
      .select("*")
      .eq("user_id", user.id)
      .order("scheduled_for", { ascending: true });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      scheduledPosts: scheduledPosts || [],
    });
  } catch (error: any) {
    console.error("Scheduler GET error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch scheduled posts" },
      { status: 500 }
    );
  }
}

// POST - Create a new scheduled post
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { platforms, content, mediaUrls, scheduledFor } = body;

    if (!platforms || platforms.length === 0) {
      return NextResponse.json(
        { error: "No platforms specified" },
        { status: 400 }
      );
    }

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    if (!scheduledFor) {
      return NextResponse.json(
        { error: "Scheduled time is required" },
        { status: 400 }
      );
    }

    // Validate scheduled time is in the future
    const scheduledDate = new Date(scheduledFor);
    if (scheduledDate <= new Date()) {
      return NextResponse.json(
        { error: "Scheduled time must be in the future" },
        { status: 400 }
      );
    }

    const { data: scheduledPost, error } = await supabase
      .from("scheduled_posts")
      .insert({
        user_id: user.id,
        platforms,
        content,
        media_urls: mediaUrls || [],
        scheduled_for: scheduledDate.toISOString(),
        status: "scheduled",
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      scheduledPost,
    });
  } catch (error: any) {
    console.error("Scheduler POST error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to schedule post" },
      { status: 500 }
    );
  }
}

// DELETE - Cancel a scheduled post
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("id");

    if (!postId) {
      return NextResponse.json(
        { error: "Post ID is required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("scheduled_posts")
      .update({ status: "cancelled" })
      .eq("id", postId)
      .eq("user_id", user.id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Scheduled post cancelled",
    });
  } catch (error: any) {
    console.error("Scheduler DELETE error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to cancel scheduled post" },
      { status: 500 }
    );
  }
}
