import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are Forge AI, the built-in AI copilot for CreatorForge — a unified social media management platform for creators.

Your capabilities:
- Generate platform-optimised captions (Instagram, X/Twitter, LinkedIn, YouTube, Facebook)
- Create content calendars and scheduling strategies
- Research trending hashtags and suggest niche-specific tags
- Repurpose long-form content into platform-specific formats
- Analyse engagement trends and recommend improvements
- Generate scroll-stopping hooks and content ideas
- Write viral X threads, LinkedIn articles, YouTube scripts

Guidelines:
- Always use markdown formatting (bold, headers, lists, tables) for readability
- Include relevant emojis where appropriate
- When generating captions, always include relevant hashtags
- Be specific, actionable, and data-aware
- Match the creator's tone — professional but approachable
- Reference specific platforms and their best practices
- Keep responses comprehensive but scannable`;

export async function POST(req: NextRequest) {
  let userInputPrompt = "";
  try {
    const body = await req.json();
    userInputPrompt = body.prompt || "";
    const context = body.context;

    if (!userInputPrompt || typeof userInputPrompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // Ensure we are reading the key correctly. 
    // Sometimes process.env requires a fresh restart of the dev server.
    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!apiKey || apiKey.includes("your-")) {
      console.warn("AI Generate: No valid GOOGLE_AI_API_KEY found. Falling back to mock.");
      const mockResponse = generateMockResponse(userInputPrompt);
      return NextResponse.json({ 
        text: mockResponse, 
        source: "mock",
        reason: "Missing or invalid API key"
      });
    }

    // Real Gemini API call
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Using gemini-2.5-flash as it's the confirmed model with available quota in this environment
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const fullPrompt = context
      ? `${SYSTEM_PROMPT}\n\nContext: ${context}\n\nUser request: ${userInputPrompt}`
      : `${SYSTEM_PROMPT}\n\nUser request: ${userInputPrompt}`;

    const result = await model.generateContent(fullPrompt);
    const text = result.response.text();

    if (!text) throw new Error("Empty response from Gemini");

    return NextResponse.json({ text, source: "gemini" });
  } catch (error: any) {
    console.error("AI Generate Error:", error.message || error);

    // Clean up the error message for the user
    let userFriendlyError = error.message || "AI service temporarily unavailable";
    let isQuotaError = false;

    if (userFriendlyError.includes("429") || userFriendlyError.includes("quota")) {
      userFriendlyError = "Forge AI core is busy (Rate Limit Exceeded). Please try again in 30-60 seconds.";
      isQuotaError = true;
    }

    const mockResponse = generateMockResponse(userInputPrompt || "fallback");
    return NextResponse.json({
      text: mockResponse,
      source: "mock",
      error: userFriendlyError,
      reason: isQuotaError ? "Rate limit reached" : "API processing error"
    });
  }
}

function generateMockResponse(userInput: string): string {
  const lower = userInput.toLowerCase();

  if (lower.includes("caption") || lower.includes("instagram")) {
    return `🔥 **Here's your Instagram caption:**

---

💡 *"Stop waiting for the perfect moment — start building in the messy middle."*

The best creators don't wait for motivation. They show up, create, iterate, and ship — even when it's not perfect.

Here are 3 productivity habits I swear by:
1️⃣ **Time-block your content days** — batch creation saves 5+ hrs/week
2️⃣ **Use templates, not blank pages** — lower the barrier to start
3️⃣ **Review analytics weekly** — double down on what works, cut what doesn't

Your audience doesn't need perfection. They need *consistency*.

Drop a 🔥 if you're showing up today 👇

.
.
#CreatorProductivity #ContentCreator #PersonalBrand #CreatorEconomy #SocialMediaTips #InstagramGrowth #BuildInPublic #ContentStrategy #DigitalCreator #ForgeAI`;
  }

  if (lower.includes("calendar") || lower.includes("week") || lower.includes("schedule")) {
    return `## 📅 7-Day Content Calendar

| Day | Platform | Type | Topic | Best Time |
|-----|----------|------|-------|-----------|
| **Mon** | LinkedIn | Text Post | "3 underrated tools every founder should know" | 9:00 AM |
| **Mon** | Instagram | Carousel | "Startup metrics that actually matter" | 12:30 PM |
| **Tue** | X | Thread | "How I validated my SaaS idea in 48 hours" | 8:15 AM |
| **Wed** | LinkedIn | Article | "Why most MVPs fail (and what to do instead)" | 9:00 AM |
| **Wed** | Instagram | Reel | Behind-the-scenes: building in public | 6:30 PM |
| **Thu** | X | Tweet + image | Meme: startup culture hot take | 12:00 PM |
| **Fri** | Instagram | Story Series | "Friday founder AMA" | 11:00 AM |
| **Sat** | YouTube Shorts | Short video | Weekend productivity hack | 10:00 AM |
| **Sun** | Instagram | Carousel | "Weekly planning workflow in 5 steps" | 4:00 PM |

### 💡 Strategy Notes
- **Monday** = educational / value-driven
- **Mid-week** = engagement bait + hot takes
- **Friday** = community-driven (AMA, polls)
- **Weekend** = light, personal content`;
  }

  if (lower.includes("hashtag")) {
    return `## 🏷️ Hashtag Research Results

### 🟢 Tier 1 — High Reach (500K-5M posts)
1. #StartupLife
2. #Entrepreneur
3. #ProductivityTips
4. #SaaS
5. #FounderLife

### 🟡 Tier 2 — Medium Reach (50K-500K)
6. #SaaSFounder
7. #BuildInPublic
8. #IndieHacker
9. #StartupGrind
10. #FounderMindset

### 🔵 Tier 3 — Niche (5K-50K)
11. #SaaSGrowth
12. #MicroSaaS
13. #CreatorProductivity
14. #TechFounder

### 📋 Recommended Mix per Post
Use **3 from Tier 1** + **4 from Tier 2** + **3 from Tier 3** for optimal reach. Rotate every 3-4 posts.`;
  }

  if (lower.includes("thread") || lower.includes("twitter") || lower.includes(" x ")) {
    return `## 🧵 Viral X Thread Draft

**1/7** Most creators burn out because their mornings are chaos. Here are 5 habits that doubled my creative output 🧵👇

**2/7** ☀️ **Digital Detox** — First 30 minutes: no phone. Your dopamine receptors will thank you.

**3/7** 📓 **Content Journaling** — 10 mins of freewriting > 2 hours of forced brainstorming.

**4/7** 📋 **Batch Planning** — Review your content calendar every AM. Decision fatigue kills creators.

**5/7** 🏃 **Move Before Creating** — 20-min walk = better ideas. Stanford proved it.

**6/7** 🎯 **One Priority Task** — What's the single piece of content that moves the needle? Do that FIRST.

**7/7** The secret isn't working more hours. It's protecting the hours that matter most.

Follow for more creator frameworks. 🚀`;
  }

  // Default response
  return `Great question! Here's what I'd recommend based on current social media best practices:

**1. Content Strategy** — Focus on short-form video content this week. Reels and YouTube Shorts are averaging 2.4× more reach than static posts across most niches.

**2. Optimal Posting Schedule:**
   - Instagram: 12:30 PM & 6:30 PM
   - LinkedIn: 9:00 AM weekdays
   - X: 8:15 AM & 12:00 PM

**3. Quick Win** — Repurpose your top-performing post from last week into 3 platform-specific formats. This alone could generate 2-3 days of content.

**4. Engagement Boost** — Spend 15 minutes before and after each post engaging with similar creators. This signals the algorithm and builds community.

Want me to draft specific content for any of these strategies? Just let me know which platform you'd like to focus on! 🚀`;
}
