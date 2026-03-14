import { NextRequest, NextResponse } from "next/server";

const THUMBNAIL_SYSTEM_PROMPT = `You are a high-end Social Media Design Lead at a world-class agency. Your goal is to generate "scroll-stopping" thumbnail design specifications.

Return ONLY a valid JSON object with this exact structure:
{
  "headline": "2-4 words, PUNCHY, all-caps headline",
  "subtext": "Short secondary hook or empty string",
  "meshGradients": [
    { "color": "#hex", "x": number(0-1), "y": number(0-1), "radius": number(0.5-1.5) },
    { "color": "#hex", "x": number(0-1), "y": number(0-1), "radius": number(0.5-1.5) },
    { "color": "#hex", "x": number(0-1), "y": number(0-1), "radius": number(0.5-1.5) }
  ],
  "accentColor": "#hex for highlights",
  "textColor": "#hex (usually white or high contrast)",
  "typography": {
    "letterSpacing": number(-0.05 to 0.1),
    "rotation": number(-5 to 5),
    "shadowColor": "rgba(0,0,0,0.8)"
  },
  "glassStyle": {
    "opacity": number(0.1-0.3),
    "blur": number(5-20),
    "border": boolean
  },
  "decor": {
    "stickers": ["emoji1", "emoji2"],
    "intensity": number(0.5-1)
  },
  "mood": "vibrant" | "dark" | "minimal" | "cyberpunk" | "luxury",
  "emotionTrigger": "One sentence psychological hook",
  "tips": ["tip1", "tip2", "tip3"]
}

Design Principles:
- Contrast is king: ensure text pops.
- Use vibrant, complementary mesh gradients.
- Typography should be tight and aggressive.
- Emojis should act as "stickers" with depth.
- Output ONLY valid JSON, no markdown.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topic, platform = "youtube", style = "modern", ratio = "16:9" } = body;

    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!apiKey || apiKey.includes("your-")) {
      return NextResponse.json({
        success: true,
        thumbnail: generateMockThumbnail(topic, platform),
        source: "mock",
      });
    }

    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const userPrompt = `Generate a thumbnail design for: "${topic}"
Platform: ${platform}
Style: ${style}
Aspect ratio: ${ratio}
Return ONLY a valid JSON object.`;

    const result = await model.generateContent(
      `${THUMBNAIL_SYSTEM_PROMPT}\n\n${userPrompt}`
    );
    const rawText = result.response.text();

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse thumbnail concept");
    }

    const thumbnail = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ success: true, thumbnail, source: "gemini" });
  } catch (error: any) {
    console.error("Thumbnail API Error:", error.message || error);

    return NextResponse.json({
      success: true,
      thumbnail: generateMockThumbnail("Creative Content", "youtube"),
      source: "mock",
      error: error.message,
    });
  }
}

function generateMockThumbnail(topic: string, platform: string) {
  const words = topic.split(" ").slice(0, 3).join(" ").toUpperCase() || "CREATE NOW";
  return {
    headline: words,
    subtext: "The Ultimate Design Guide",
    meshGradients: [
      { color: "#7C3AED", x: 0.2, y: 0.2, radius: 1.2 },
      { color: "#2563EB", x: 0.8, y: 0.8, radius: 1.1 },
      { color: "#1E293B", x: 0.5, y: 0.5, radius: 0.8 }
    ],
    accentColor: "#F59E0B",
    textColor: "#FFFFFF",
    typography: {
      letterSpacing: 0.02,
      rotation: -2,
      shadowColor: "rgba(0,0,0,0.6)"
    },
    glassStyle: {
      opacity: 0.2,
      blur: 15,
      border: true
    },
    decor: {
      stickers: ["🚀", "🔥"],
      intensity: 0.8
    },
    mood: "vibrant",
    emotionTrigger: "High-energy colors and bold contrasts create instant curiosity.",
    tips: [
      "Use high-contrast mesh gradients to guide the eye.",
      "Keep text large and centered for better mobile visibility.",
      "Glassmorphism plates help text stand out on busy backgrounds."
    ]
  };
}
