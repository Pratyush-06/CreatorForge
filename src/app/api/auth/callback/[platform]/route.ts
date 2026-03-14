import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  exchangeCodeForToken,
  fetchUserProfile,
  calculateTokenExpiration,
} from "@/lib/oauth/token-exchange";
import { type RealPlatform, isRealOAuth } from "@/lib/oauth/config";
import { isLinkedInNotificationsConfigured, syncLinkedInPageSubscriptions } from "@/lib/social/linkedin-page-notifications";

export async function GET(
  request: NextRequest,
  { params }: { params: { platform: string } }
) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const platform = params.platform;

  // Check if platform uses real OAuth
  if (!isRealOAuth(platform)) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/settings?error=invalid_platform&platform=${platform}`,
        request.url
      )
    );
  }

  // Handle OAuth errors
  if (error) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/settings?error=${encodeURIComponent(error)}&platform=${platform}`,
        request.url
      )
    );
  }

  // Validate required parameters
  if (!code || !state) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/settings?error=missing_parameters&platform=${platform}`,
        request.url
      )
    );
  }

  try {
    // Get authenticated user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(
        new URL("/auth/login?error=not_authenticated", request.url)
      );
    }

    // Verify state matches user session (CSRF protection)
    // In production, store state in session/cookie and verify here
    // For now, we'll skip this validation

    // Exchange authorization code for access token
    const tokenResponse = await exchangeCodeForToken(platform, code);

    // Fetch user profile from platform
    const userProfile = await fetchUserProfile(platform, tokenResponse.access_token);

    // Calculate token expiration
    const expiresAt = calculateTokenExpiration(tokenResponse.expires_in);
    const grantedScopes = tokenResponse.scope?.split(" ") || [];

    // Check if connection already exists
    const { data: existingConnection } = await supabase
      .from("social_connections")
      .select("id")
      .eq("user_id", user.id)
      .eq("platform", platform)
      .eq("platform_user_id", userProfile.id)
      .single();

    let connectionId = existingConnection?.id;

    if (existingConnection) {
      // Update existing connection
      const { error: updateError } = await supabase
        .from("social_connections")
        .update({
          access_token: tokenResponse.access_token,
          refresh_token: tokenResponse.refresh_token,
          token_expires_at: expiresAt?.toISOString(),
          platform_username: userProfile.username,
          platform_display_name: userProfile.display_name,
          platform_avatar_url: userProfile.avatar_url,
          is_active: true,
          last_synced_at: new Date().toISOString(),
          scopes: grantedScopes,
        })
        .eq("id", existingConnection.id);

      if (updateError) throw updateError;
    } else {
      // Create new connection
      const { data: insertedConnection, error: insertError } = await supabase
        .from("social_connections")
        .insert({
          user_id: user.id,
          platform,
          platform_user_id: userProfile.id,
          platform_username: userProfile.username,
          platform_display_name: userProfile.display_name,
          platform_avatar_url: userProfile.avatar_url,
          access_token: tokenResponse.access_token,
          refresh_token: tokenResponse.refresh_token,
          token_expires_at: expiresAt?.toISOString(),
          scopes: grantedScopes,
          is_active: true,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;
      connectionId = insertedConnection?.id;
    }

    if (
      platform === "linkedin" &&
      connectionId &&
      grantedScopes.includes("rw_organization_admin") &&
      isLinkedInNotificationsConfigured()
    ) {
      try {
        await syncLinkedInPageSubscriptions({
          userId: user.id,
          connectionId,
          accessToken: tokenResponse.access_token,
          personId: userProfile.id,
        });
      } catch (syncError) {
        console.error("LinkedIn page notification setup failed:", syncError);
      }
    }

    // Redirect back to settings with success message
    return NextResponse.redirect(
      new URL(`/dashboard/settings?success=connected&platform=${platform}`, request.url)
    );
  } catch (err: any) {
    console.error(`OAuth callback error for ${platform}:`, err);
    return NextResponse.redirect(
      new URL(
        `/dashboard/settings?error=${encodeURIComponent(err.message || "connection_failed")}&platform=${platform}`,
        request.url
      )
    );
  }
}
