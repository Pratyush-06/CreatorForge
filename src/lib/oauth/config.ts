// OAuth configuration for all social platforms

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: readonly string[];
}

export const realOAuthPlatforms = ["youtube", "linkedin", "facebook", "instagram", "twitter"] as const;
export type RealPlatform = typeof realOAuthPlatforms[number];

// Platforms that use mock OAuth (pending real setup)
export const mockOAuthPlatforms = [] as const;
export type MockPlatform = string; // No mock platforms left, but keep type for backwards compatibility

export type Platform = RealPlatform | string;

export const oauthConfigs: Record<RealPlatform, OAuthConfig> = {
  youtube: {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    redirectUri: process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/youtube`,
    authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: [
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube.readonly",
      "https://www.googleapis.com/auth/userinfo.profile",
    ],
  },
  linkedin: {
    clientId: process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID || "",
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
    redirectUri: process.env.LINKEDIN_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/linkedin`,
    authorizationUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    scopes: ["openid", "profile", "email", "w_member_social"],
  },
  facebook: {
    clientId: process.env.NEXT_PUBLIC_META_APP_ID || "",
    clientSecret: process.env.META_APP_SECRET || "",
    redirectUri: process.env.META_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/facebook`,
    authorizationUrl: "https://www.facebook.com/v19.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v19.0/oauth/access_token",
    scopes: ["email", "public_profile", "pages_show_list", "pages_read_engagement", "pages_manage_posts"],
  },
  instagram: {
    clientId: process.env.NEXT_PUBLIC_META_APP_ID || "",
    clientSecret: process.env.META_APP_SECRET || "",
    redirectUri: process.env.META_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/instagram`,
    authorizationUrl: "https://www.facebook.com/v19.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v19.0/oauth/access_token",
    scopes: ["instagram_basic", "instagram_content_publish", "pages_show_list"],
  },
  twitter: {
    clientId: process.env.NEXT_PUBLIC_TWITTER_CLIENT_ID || "",
    clientSecret: process.env.TWITTER_CLIENT_SECRET || "",
    redirectUri: process.env.TWITTER_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/twitter`,
    authorizationUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    scopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
  },
};

export function getOAuthConfig(platform: RealPlatform): OAuthConfig {
  return oauthConfigs[platform];
}

// Generate OAuth authorization URL
export function generateAuthUrl(platform: RealPlatform, state: string): string {
  const config = getOAuthConfig(platform);
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes.join(" "),
    response_type: "code",
    state,
  });

  return `${config.authorizationUrl}?${params.toString()}`;
}

// Check if platform uses real OAuth
export function isRealOAuth(platform: string): platform is RealPlatform {
  return realOAuthPlatforms.includes(platform as RealPlatform);
}

// Check if platform uses mock OAuth (currently none)
export function isMockOAuth(platform: string): boolean {
  return false;
}
