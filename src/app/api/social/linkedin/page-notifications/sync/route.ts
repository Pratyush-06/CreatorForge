import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isLinkedInNotificationsConfigured, syncLinkedInPageSubscriptions } from "@/lib/social/linkedin-page-notifications";

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!isLinkedInNotificationsConfigured()) {
      return NextResponse.json(
        {
          error:
            "LinkedIn page notifications are not configured. Set LINKEDIN_DEVELOPER_APPLICATION_ID or LINKEDIN_DEVELOPER_APPLICATION_URN and LINKEDIN_WEBHOOK_URL or NEXT_PUBLIC_APP_URL.",
        },
        { status: 400 }
      );
    }

    const { data: connection, error: connectionError } = await supabase
      .from("social_connections")
      .select("id, access_token, platform_user_id, scopes")
      .eq("user_id", user.id)
      .eq("platform", "linkedin")
      .eq("is_active", true)
      .maybeSingle();

    if (connectionError) {
      throw connectionError;
    }

    if (!connection?.access_token || !connection.platform_user_id) {
      return NextResponse.json({ error: "LinkedIn is not connected." }, { status: 400 });
    }

    if (!connection.scopes?.includes("rw_organization_admin")) {
      return NextResponse.json(
        { error: "Reconnect LinkedIn and grant rw_organization_admin to enable live Page notifications." },
        { status: 400 }
      );
    }

    const result = await syncLinkedInPageSubscriptions({
      userId: user.id,
      connectionId: connection.id,
      accessToken: connection.access_token,
      personId: connection.platform_user_id,
    });

    return NextResponse.json({
      success: true,
      message:
        result.subscribedOrganizations > 0
          ? `LinkedIn live Page notifications enabled for ${result.subscribedOrganizations} admin page(s).`
          : "No LinkedIn admin pages were found for this account.",
      ...result,
    });
  } catch (error: any) {
    console.error("LinkedIn page notification sync error:", error);
    return NextResponse.json({ error: error.message || "Failed to sync LinkedIn Page notifications." }, { status: 500 });
  }
}
