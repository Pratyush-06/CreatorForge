import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateAuthUrl, isRealOAuth } from "@/lib/oauth/config";
import { randomBytes } from "crypto";

export async function GET(
  request: NextRequest,
  { params }: { params: { platform: string } }
) {
  const platform = params.platform;

  try {
    // Check if platform uses real OAuth
    if (!isRealOAuth(platform)) {
      return NextResponse.json(
        { error: "This platform uses mock OAuth. Real OAuth not configured yet." },
        { status: 400 }
      );
    }

    // Get authenticated user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Generate random state for CSRF protection
    const state = randomBytes(32).toString("hex");

    // In production, store state in session/cookie for verification
    // For now, we'll just pass it through

    // Generate OAuth authorization URL
    const authUrl = generateAuthUrl(platform, state);

    // Redirect to OAuth provider
    return NextResponse.redirect(authUrl);
  } catch (err: any) {
    console.error(`OAuth initiation error for ${platform}:`, err);
    return NextResponse.json(
      { error: err.message || "Failed to initiate OAuth flow" },
      { status: 500 }
    );
  }
}
