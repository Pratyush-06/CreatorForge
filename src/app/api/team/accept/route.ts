import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/auth/login?error=missing_token", request.url));
  }

  try {
    const supabase = createServiceClient();

    // Find the invite
    const { data: invite, error: inviteError } = await supabase
      .from("team_invites")
      .select("*")
      .eq("token", token)
      .eq("status", "pending")
      .maybeSingle();

    if (inviteError) throw inviteError;

    if (!invite) {
      return NextResponse.redirect(
        new URL("/auth/login?error=invite_expired_or_invalid", request.url)
      );
    }

    // Mark invite as accepted
    const { error: updateError } = await supabase
      .from("team_invites")
      .update({ status: "accepted", accepted_at: new Date().toISOString() })
      .eq("id", invite.id);

    if (updateError) throw updateError;

    // Add as team member
    const { error: memberError } = await supabase
      .from("team_members")
      .insert({
        workspace_owner_id: invite.workspace_owner_id,
        email: invite.email,
        display_name: invite.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
        role: invite.role,
        status: "active",
      });

    if (memberError) throw memberError;

    // Redirect to dashboard with success
    return NextResponse.redirect(
      new URL("/dashboard?invite=accepted", request.url)
    );
  } catch (error: any) {
    console.error("Accept invite error:", error);
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(error.message || "invite_failed")}`, request.url)
    );
  }
}
