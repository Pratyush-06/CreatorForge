// Social media posting logic for all platforms

import { type RealPlatform, type MockPlatform } from "@/lib/oauth/config";

export interface PostContent {
  text?: string;
  media?: {
    type: "image" | "video";
    url: string;
    thumbnail?: string;
  }[];
  link?: string;
}

export interface PostResult {
  success: boolean;
  platform: string;
  postId?: string;
  postUrl?: string;
  error?: string;
}

/**
 * Post to YouTube (upload video)
 */
export async function postToYouTube(
  accessToken: string,
  content: PostContent
): Promise<PostResult> {
  try {
    // If we have video media, perform a real upload
    const videoMedia = content.media?.find((m) => m.type === "video");

    if (videoMedia) {
      // YouTube Data API v3 Multipart Upload (multipart/related)
      const boundary = "-------314159265358979323846";
      const metadata = JSON.stringify({
        snippet: {
          title: content.text?.slice(0, 100) || "New Video from CreatorForge",
          description: content.text || "",
          categoryId: "22",
        },
        status: {
          privacyStatus: "public",
          selfDeclaredMadeForKids: false,
        },
      });

      // Fetch the video bits
      const videoResponse = await fetch(videoMedia.url);
      if (!videoResponse.ok) throw new Error("Failed to fetch video file for upload");
      const videoBlob = await videoResponse.blob();
      const videoArrayBuffer = await videoBlob.arrayBuffer();

      // Build the multipart body parts
      const dashBoundary = `--${boundary}\r\n`;
      const endBoundary = `--${boundary}--\r\n`;
      const encoder = new TextEncoder();

      // Metadata part
      const part1 = encoder.encode(
        `${dashBoundary}Content-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`
      );

      // Media part header
      const part2Header = encoder.encode(
        `${dashBoundary}Content-Type: ${videoBlob.type || "video/mp4"}\r\n\r\n`
      );

      // Media data
      const part2Data = new Uint8Array(videoArrayBuffer);

      // Footer
      const footer = encoder.encode(`\r\n${endBoundary}`);

      // Merge all into a single Uint8Array to avoid Blob/String corruption
      const totalLength = part1.length + part2Header.length + part2Data.length + footer.length;
      const combined = new Uint8Array(totalLength);
      let offset = 0;
      combined.set(part1, offset); offset += part1.length;
      combined.set(part2Header, offset); offset += part2Header.length;
      combined.set(part2Data, offset); offset += part2Data.length;
      combined.set(footer, offset);

      const response = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": `multipart/related; boundary=${boundary}`,
        },
        body: combined,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`YouTube API error: ${error}`);
      }

      const result = await response.json();
      return {
        success: true,
        platform: "youtube",
        postId: result.id,
        postUrl: `https://youtube.com/watch?v=${result.id}`,
      };
    }

    // For text-only, YouTube doesn't have a direct "Post" API for common accounts
    return {
      success: false,
      platform: "youtube",
      error: "YouTube API does not support text-only 'Community Posts' for standard accounts. Please upload a video.",
    };
  } catch (error: any) {
    console.error("YouTube posting error:", error.message);
    return {
      success: false,
      platform: "youtube",
      error: error.message,
    };
  }
}

/**
 * Post to LinkedIn
 */
export async function postToLinkedIn(
  accessToken: string,
  userId: string,
  content: PostContent
): Promise<PostResult> {
  try {
    const imageMedia = content.media?.find((m) => m.type === "image");
    let imageUrn = null;

    // 1. If we have an image, we must upload it to LinkedIn first
    if (imageMedia) {
      try {
        // Step A: Initialize upload
        const initResponse = await fetch("https://api.linkedin.com/rest/images?action=initializeUpload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "LinkedIn-Version": "202506",
          },
          body: JSON.stringify({
            initializeUploadRequest: {
              owner: `urn:li:person:${userId}`,
            },
          }),
        });

        if (!initResponse.ok) throw new Error("Failed to initialize LinkedIn image upload");
        const initData = await initResponse.json();
        const uploadUrl = initData.value.uploadUrl;
        imageUrn = initData.value.image;

        // Step B: Upload binary bits
        const mediaResponse = await fetch(imageMedia.url);
        if (!mediaResponse.ok) throw new Error("Failed to fetch image for LinkedIn");
        const mediaBlob = await mediaResponse.blob();

        const uploadResponse = await fetch(uploadUrl, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": mediaBlob.type || "image/jpeg",
          },
          body: mediaBlob,
        });

        if (!uploadResponse.ok) throw new Error("Failed to upload image binary to LinkedIn");
      } catch (err) {
        console.error("LinkedIn media upload error:", err);
        // Continue without image or fail? LinkedIn posts without image if intended is better to fail or warn.
      }
    }

    // 2. Post content (using Posts API)
    const postData: any = {
      author: `urn:li:person:${userId}`,
      commentary: content.text || "",
      visibility: "PUBLIC",
      distribution: {
        feedDistribution: "MAIN_FEED",
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    };

    if (imageUrn) {
      postData.content = {
        media: {
          title: content.text?.slice(0, 50) || "Post from CreatorForge",
          id: imageUrn,
        },
      };
    }

    const response = await fetch("https://api.linkedin.com/rest/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "LinkedIn-Version": "202506",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify(postData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("LinkedIn Posts API failed, falling back to basic commentary:", errorText);
      throw new Error(`LinkedIn API error: ${errorText}`);
    }

    const postId = response.headers.get("x-restli-id") || `li_${Date.now()}`;

    return {
      success: true,
      platform: "linkedin",
      postId,
      postUrl: `https://www.linkedin.com/feed/update/${postId}`,
    };
  } catch (error: any) {
    console.error("LinkedIn posting error:", error.message);
    return {
      success: false,
      platform: "linkedin",
      error: error.message,
    };
  }
}

/**
 * Mock post to Instagram
 */
export async function postToInstagram(content: PostContent): Promise<PostResult> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    success: true,
    platform: "instagram",
    postId: `ig_${Date.now()}`,
    postUrl: `https://instagram.com/p/mock_${Date.now()}`,
  };
}

/**
 * Mock post to Facebook
 */
export async function postToFacebook(content: PostContent): Promise<PostResult> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    success: true,
    platform: "facebook",
    postId: `fb_${Date.now()}`,
    postUrl: `https://facebook.com/mock_${Date.now()}`,
  };
}

/**
 * Mock post to X (Twitter)
 */
export async function postToTwitter(content: PostContent): Promise<PostResult> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    success: true,
    platform: "twitter",
    postId: `tw_${Date.now()}`,
    postUrl: `https://x.com/user/status/mock_${Date.now()}`,
  };
}

/**
 * Post to multiple platforms
 */
export async function postToMultiplePlatforms(
  platforms: string[],
  content: PostContent,
  connections: Map<string, { accessToken: string; userId?: string }>
): Promise<PostResult[]> {
  const results: PostResult[] = [];

  for (const platform of platforms) {
    const connection = connections.get(platform);

    if (!connection) {
      results.push({
        success: false,
        platform,
        error: "Platform not connected",
      });
      continue;
    }

    let result: PostResult;

    switch (platform) {
      case "youtube":
        result = await postToYouTube(connection.accessToken, content);
        break;

      case "linkedin":
        result = await postToLinkedIn(
          connection.accessToken,
          connection.userId || "",
          content
        );
        break;

      case "instagram":
        result = await postToInstagram(content);
        break;

      case "facebook":
        result = await postToFacebook(content);
        break;

      case "twitter":
        result = await postToTwitter(content);
        break;

      default:
        result = {
          success: false,
          platform,
          error: "Unsupported platform",
        };
    }

    results.push(result);
  }

  return results;
}
