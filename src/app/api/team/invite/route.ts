import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Resend } from "resend";
import { randomBytes } from "crypto";

const resend = new Resend(process.env.RESEND_API_KEY);

// POST — Send an invite
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { email, role } = await request.json();

    if (!email || !role) {
      return NextResponse.json({ error: "Email and role required" }, { status: 400 });
    }

    // Check for duplicate invite
    const { data: existing } = await supabase
      .from("team_invites")
      .select("id")
      .eq("workspace_owner_id", user.id)
      .eq("email", email.toLowerCase())
      .eq("status", "pending")
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: "An invite has already been sent to this email" }, { status: 400 });
    }

    // Generate a unique token
    const token = randomBytes(32).toString("hex");

    // Store invite in DB
    const { data: invite, error: insertError } = await supabase
      .from("team_invites")
      .insert({
        workspace_owner_id: user.id,
        email: email.toLowerCase(),
        role,
        token,
        status: "pending",
      })
      .select("id, email, role, token, sent_at")
      .single();

    if (insertError) throw insertError;

    // Build the invite accept URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const acceptUrl = `${appUrl}/api/team/accept?token=${token}`;

    // Send email via Resend
    const senderName = user.user_metadata?.full_name || user.email || "A team member";

    let emailResult: any = null;
    let emailError: any = null;

    try {
      emailResult = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "CreatorForge <onboarding@resend.dev>",
        to: email.toLowerCase(),
        subject: `${senderName} invited you to join their CreatorForge workspace`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
            <div style="text-align: center; margin-bottom: 32px;">
              <div style="display: inline-block; background: #7c3aed; border-radius: 12px; padding: 12px; margin-bottom: 16px;">
                <span style="color: white; font-size: 20px; font-weight: bold;">⚡</span>
              </div>
              <h1 style="margin: 0; font-size: 22px; color: #111;">You're invited to CreatorForge</h1>
            </div>
            
            <p style="color: #555; font-size: 15px; line-height: 1.6;">
              <strong>${senderName}</strong> has invited you to join their workspace as an <strong>${role}</strong>.
            </p>
            
            <p style="color: #555; font-size: 14px; line-height: 1.6;">
              CreatorForge is an AI-powered creator OS that unifies publishing, DMs, analytics, and team collaboration across all your social platforms.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${acceptUrl}" style="display: inline-block; background: #7c3aed; color: white; text-decoration: none; padding: 12px 32px; border-radius: 10px; font-size: 15px; font-weight: 600;">
                Accept Invitation
              </a>
            </div>
            
            <p style="color: #999; font-size: 12px; text-align: center;">
              Or copy this link: <br/>
              <a href="${acceptUrl}" style="color: #7c3aed; word-break: break-all;">${acceptUrl}</a>
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;" />
            <p style="color: #bbb; font-size: 11px; text-align: center;">
              Sent by CreatorForge · This invite will expire in 7 days
            </p>
          </div>
        `,
      });
      console.log("Resend email result:", JSON.stringify(emailResult));
    } catch (err: any) {
      emailError = err?.message || String(err);
      console.error("Email send failed:", emailError);
    }

    return NextResponse.json({
      success: true,
      invite,
      message: emailError
        ? `Invite saved but email failed: ${emailError}`
        : `Invite email sent to ${email}`,
      emailResult,
      emailError,
    });
  } catch (error: any) {
    console.error("Team invite error:", error);
    return NextResponse.json({ error: error.message || "Failed to send invite" }, { status: 500 });
  }
}

// GET — List all invites + members
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const [membersResult, invitesResult] = await Promise.all([
      supabase
        .from("team_members")
        .select("*")
        .eq("workspace_owner_id", user.id)
        .eq("status", "active")
        .order("joined_at", { ascending: true }),
      supabase
        .from("team_invites")
        .select("*")
        .eq("workspace_owner_id", user.id)
        .eq("status", "pending")
        .order("sent_at", { ascending: false }),
    ]);

    if (membersResult.error) throw membersResult.error;
    if (invitesResult.error) throw invitesResult.error;

    return NextResponse.json({
      success: true,
      members: membersResult.data || [],
      invites: invitesResult.data || [],
    });
  } catch (error: any) {
    console.error("Team list error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE — Revoke invite
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { inviteId } = await request.json();

    const { error } = await supabase
      .from("team_invites")
      .update({ status: "revoked" })
      .eq("id", inviteId)
      .eq("workspace_owner_id", user.id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Revoke invite error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH — Change member role or remove
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { memberId, action, role } = await request.json();

    if (action === "change_role" && role) {
      const { error } = await supabase
        .from("team_members")
        .update({ role })
        .eq("id", memberId)
        .eq("workspace_owner_id", user.id);

      if (error) throw error;
      return NextResponse.json({ success: true, message: `Role updated to ${role}` });
    }

    if (action === "remove") {
      const { error } = await supabase
        .from("team_members")
        .update({ status: "removed" })
        .eq("id", memberId)
        .eq("workspace_owner_id", user.id);

      if (error) throw error;
      return NextResponse.json({ success: true, message: "Member removed" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Team PATCH error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
