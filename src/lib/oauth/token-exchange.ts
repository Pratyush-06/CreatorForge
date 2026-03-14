// OAuth token exchange and refresh logic

import { getOAuthConfig, type RealPlatform } from "./config";

export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type: string;
  scope?: string;
}

export interface UserProfile {
  id: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  email?: string;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(
  platform: RealPlatform,
  code: string
): Promise<TokenResponse> {
  const config = getOAuthConfig(platform);

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    redirect_uri: config.redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch(config.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token exchange failed: ${error}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Refresh an expired access token
 */
export async function refreshAccessToken(
  platform: RealPlatform,
  refreshToken: string
): Promise<TokenResponse> {
  const config = getOAuthConfig(platform);

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const response = await fetch(config.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token refresh failed: ${error}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Fetch user profile from platform
 */
export async function fetchUserProfile(
  platform: RealPlatform,
  accessToken: string
): Promise<UserProfile> {
  let url: string;
  let headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
  };

  switch (platform) {
    case "youtube":
      url = "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true";
      break;

    case "linkedin":
      url = "https://api.linkedin.com/v2/userinfo";
      break;

    case "facebook":
      url = "https://graph.facebook.com/v19.0/me?fields=id,name,email,picture.type(large)";
      break;

    case "instagram":
      url = "https://graph.facebook.com/v19.0/me?fields=id,name,instagram_business_account{id,username,profile_picture_url}";
      break;

    case "twitter":
      url = "https://api.twitter.com/2/users/me?user.fields=profile_image_url,description,public_metrics";
      break;

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to fetch user profile: ${error}`);
  }

  const data = await response.json();

  // Normalize response based on platform
  return normalizeUserProfile(platform, data);
}

/**
 * Normalize user profile data from different platforms
 */
function normalizeUserProfile(platform: RealPlatform, data: any): UserProfile {
  switch (platform) {
    case "youtube":
      const channel = data.items?.[0];
      return {
        id: channel?.id || "",
        username: channel?.snippet?.customUrl,
        display_name: channel?.snippet?.title,
        avatar_url: channel?.snippet?.thumbnails?.default?.url,
      };

    case "linkedin":
      return {
        id: data.sub,
        display_name: data.name,
        email: data.email,
        avatar_url: data.picture,
      };

    case "facebook":
      return {
        id: data.id,
        username: data.name,
        display_name: data.name,
        email: data.email,
        avatar_url: data.picture?.data?.url,
      };

    case "instagram":
      const ig = data.instagram_business_account || data;
      return {
        id: ig.id || data.id,
        username: ig.username || data.name,
        display_name: data.name,
        avatar_url: ig.profile_picture_url,
      };

    case "twitter":
      const tw = data.data;
      return {
        id: tw.id,
        username: tw.username,
        display_name: tw.name,
        avatar_url: tw.profile_image_url,
      };

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

/**
 * Calculate token expiration timestamp
 */
export function calculateTokenExpiration(expiresIn?: number): Date | null {
  if (!expiresIn) return null;
  return new Date(Date.now() + expiresIn * 1000);
}
