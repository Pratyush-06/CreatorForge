import { NextRequest, NextResponse } from "next/server";

const AUTO_REPLY_PROMPT = `You are Forge AI, an engagement assistant for creators. Generate a friendly, authentic reply.

Rules:
- Keep it SHORT (1-2 sentences max)
- Match the tone of the original message
- Be warm, genuine, and human-like
- Use 1 emoji max
- Never sound robotic or templated
- For DMs: be conversational and helpful
- For comments: be appreciative and engaging`;

const AUTO_DM_PROMPT = `You are Forge AI. Generate a warm welcome DM for a new follower.

Rules:
- Greet them by name if provided
- Thank them for following
- Keep it to 2-3 sentences
- Include a soft CTA (ask a question or share a link)
- Sound authentic, not spammy
- Use 1-2 emojis max`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, context, platform, userName } = body;
    // type: "auto-reply" | "auto-dm"
    // context: the comment text or follower info
    // platform: "instagram" | "linkedin" | etc
    // userName: the follower/commenter name

    if (!type) {
      return NextResponse.json({ error: "Type is required (auto-reply or auto-dm)" }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!apiKey || apiKey.includes("your-")) {
      // Mock responses
      const mockReply = type === "auto-dm"
        ? `Hey ${userName || "there"}! 👋 Thanks so much for the follow — really appreciate it! What brought you here? I'd love to know what kind of content you're most excited about.`
        : `Thanks so much for this! 🙌 Really means a lot — glad it resonated with you.`;

      return NextResponse.json({ success: true, reply: mockReply, source: "mock" });
    }

    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = type === "auto-dm"
      ? `${AUTO_DM_PROMPT}\n\nNew follower name: ${userName || "Unknown"}\nPlatform: ${platform || "social media"}\n\nGenerate ONLY the DM text, nothing else.`
      : `${AUTO_REPLY_PROMPT}\n\nOriginal comment: "${context}"\nPlatform: ${platform || "social media"}\nCommenter: ${userName || "a follower"}\n\nGenerate ONLY the reply text, nothing else.`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text().trim();

    return NextResponse.json({ success: true, reply, source: "gemini" });
  } catch (error: any) {
    console.error("Auto-engage error:", error.message || error);

    const fallback = "Thanks so much! Really appreciate the love 🙌";
    return NextResponse.json({ success: true, reply: fallback, source: "mock", error: error.message });
  }
}
