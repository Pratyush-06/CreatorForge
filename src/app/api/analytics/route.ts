import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchAllAnalytics } from "@/lib/social/analytics";

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Get all connected accounts
    const { data: connections, error: connectionsError } = await supabase
      .from("social_connections")
      .select("platform, access_token, platform_user_id")
      .eq("user_id", user.id)
      .eq("is_active", true);

    if (connectionsError) {
      throw connectionsError;
    }

    if (!connections || connections.length === 0) {
      return NextResponse.json({
        success: true,
        analytics: [],
        message: "No connected platforms",
      });
    }

    // Fetch analytics for all platforms
    const analytics = await fetchAllAnalytics(connections);

    return NextResponse.json({
      success: true,
      analytics,
      totalPlatforms: connections.length,
    });
  } catch (error: any) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
