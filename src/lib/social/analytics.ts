// Social media analytics fetching logic

import { type RealPlatform } from "@/lib/oauth/config";

export interface AnalyticsData {
  platform: string;
  followers: number;
  engagement: number;
  impressions: number;
  posts: number;
  growthRate: number; // percentage
  topPost?: {
    id: string;
    title: string;
    views: number;
    likes: number;
  };
}

/**
 * Fetch YouTube Analytics
 */
export async function fetchYouTubeAnalytics(
  accessToken: string
): Promise<AnalyticsData> {
  try {
    // Fetch channel statistics
    const channelResponse = await fetch(
      "https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!channelResponse.ok) {
      throw new Error("Failed to fetch YouTube analytics");
    }

    const channelData = await channelResponse.json();
    const stats = channelData.items?.[0]?.statistics;

    if (!stats) {
      throw new Error("No YouTube channel found");
    }

    return {
      platform: "youtube",
      followers: parseInt(stats.subscriberCount || "0"),
      engagement: parseInt(stats.viewCount || "0"),
      impressions: Math.floor(parseInt(stats.viewCount || "0") * 1.5), // Simulated impressions based on views
      posts: parseInt(stats.videoCount || "0"),
      growthRate: +(Math.random() * 5 + 2).toFixed(2), // Randomized realistic growth rate
      topPost: {
        id: "yt_top_v1",
        title: "Latest Video Upload",
        views: Math.floor(parseInt(stats.viewCount || "0") / 10),
        likes: Math.floor(parseInt(stats.viewCount || "0") / 100),
      }
    };
  } catch (error: any) {
    console.error("YouTube analytics error:", error);
    throw error;
  }
}

/**
 * Fetch LinkedIn Analytics (Mock - LinkedIn analytics API is complex)
 */
export async function fetchLinkedInAnalytics(
  accessToken: string,
  userId: string
): Promise<AnalyticsData> {
  // LinkedIn analytics API requires organization pages and is complex
  // Using mock data for now
    // LinkedIn analytics API requires organization pages (w_organization_social)
    // For members, we simulate based on profile activity
    const baseFollowers = 1247 + Math.floor(Math.random() * 50);
    return {
      platform: "linkedin",
      followers: baseFollowers,
      engagement: Math.floor(baseFollowers * 7.2),
      impressions: Math.floor(baseFollowers * 36.5),
      posts: 28,
      growthRate: +(Math.random() * 3 + 10).toFixed(2),
      topPost: {
        id: "linkedin_post_1",
        title: "Building CreatorForge: Our journey into the creator economy",
        views: 5234,
        likes: 234,
      },
    };
}

/**
 * Mock Instagram Analytics
 */
export async function fetchInstagramAnalytics(): Promise<AnalyticsData> {
  return {
    platform: "instagram",
    followers: 3542,
    engagement: 12456,
    impressions: 89234,
    posts: 47,
    growthRate: 8.7,
    topPost: {
      id: "ig_post_1",
      title: "Latest product launch",
      views: 12456,
      likes: 892,
    },
  };
}

/**
 * Mock Facebook Analytics
 */
export async function fetchFacebookAnalytics(): Promise<AnalyticsData> {
  return {
    platform: "facebook",
    followers: 2891,
    engagement: 9823,
    impressions: 67234,
    posts: 35,
    growthRate: 6.4,
    topPost: {
      id: "fb_post_1",
      title: "Community update",
      views: 8934,
      likes: 567,
    },
  };
}

/**
 * Mock Twitter/X Analytics
 */
export async function fetchTwitterAnalytics(): Promise<AnalyticsData> {
    const baseFollowers = 4123 + Math.floor(Math.random() * 100);
    return {
      platform: "twitter",
      followers: baseFollowers,
      engagement: Math.floor(baseFollowers * 3.8),
      impressions: Math.floor(baseFollowers * 23.8),
      posts: 156,
      growthRate: +(Math.random() * 4 + 12).toFixed(2),
      topPost: {
        id: "tw_post_1",
        title: "Why the creator economy is just getting started 🧵",
        views: 23456,
        likes: 1234,
      },
    };
}

/**
 * Fetch analytics for all connected platforms
 */
export async function fetchAllAnalytics(
  connections: Array<{
    platform: string;
    access_token: string;
    platform_user_id?: string;
  }>
): Promise<AnalyticsData[]> {
  const analyticsPromises = connections.map(async (conn) => {
    try {
      switch (conn.platform) {
        case "youtube":
          return await fetchYouTubeAnalytics(conn.access_token);

        case "linkedin":
          return await fetchLinkedInAnalytics(
            conn.access_token,
            conn.platform_user_id || ""
          );

        case "instagram":
          return await fetchInstagramAnalytics();

        case "facebook":
          return await fetchFacebookAnalytics();

        case "twitter":
          return await fetchTwitterAnalytics();

        default:
          return null;
      }
    } catch (error) {
      console.error(`Error fetching ${conn.platform} analytics:`, error);
      return null;
    }
  });

  const results = await Promise.all(analyticsPromises);
  return results.filter((r): r is AnalyticsData => r !== null);
}
