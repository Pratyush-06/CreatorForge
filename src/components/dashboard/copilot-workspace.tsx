"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  Copy,
  Hash,
  Lightbulb,
  MessageSquare,
  PenLine,
  RefreshCw,
  Send,
  Sparkles,
  TrendingUp,
  Wand2,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

/* ─── Types ──────────────────────────────────────────── */

interface PromptTemplate {
  id: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  title: string;
  description: string;
  prompt: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  timestamp: Date;
}

/* ─── Prompt Templates ───────────────────────────────── */

const promptTemplates: PromptTemplate[] = [
  {
    id: "caption",
    icon: PenLine,
    color: "text-violet-400",
    bg: "border-violet-500/20 bg-violet-500/10",
    title: "Generate Caption",
    description: "Create platform-optimised captions with tone, hashtags, and emoji.",
    prompt:
      "Generate an engaging Instagram caption for a post about creator productivity tips. Use a bold, motivational tone with relevant hashtags and emojis.",
  },
  {
    id: "repurpose",
    icon: RefreshCw,
    color: "text-blue-400",
    bg: "border-blue-500/20 bg-blue-500/10",
    title: "Repurpose Content",
    description: "Turn one post into platform-specific versions for X, LinkedIn, YouTube.",
    prompt:
      "Take my top-performing Instagram post about '5 morning habits for creators' and repurpose it into a LinkedIn thought-leadership article, an X thread, and a YouTube Shorts script.",
  },
  {
    id: "calendar",
    icon: Calendar,
    color: "text-emerald-400",
    bg: "border-emerald-500/20 bg-emerald-500/10",
    title: "Weekly Content Calendar",
    description: "Plan a full week of content across all connected platforms.",
    prompt:
      "Create a 7-day content calendar for a creator in the tech/startup niche. Include posts for Instagram, X, LinkedIn, YouTube Shorts, and Facebook. Specify post type, topic, and best posting time for each.",
  },
  {
    id: "hashtags",
    icon: Hash,
    color: "text-sky-400",
    bg: "border-sky-500/20 bg-sky-500/10",
    title: "Hashtag Research",
    description: "Find trending, low-competition hashtags for your niche.",
    prompt:
      "Research and suggest 20 high-performing hashtags for a SaaS founder sharing content about productivity and startup culture on Instagram and LinkedIn. Group them by reach tier.",
  },
  {
    id: "trends",
    icon: TrendingUp,
    color: "text-amber-400",
    bg: "border-amber-500/20 bg-amber-500/10",
    title: "Analyze Engagement",
    description: "Understand what's working and what to double down on.",
    prompt:
      "Analyze my recent engagement trends across Instagram, LinkedIn, and X. Tell me which content type is performing best, suggest improvements, and recommend the optimal posting frequency for each platform.",
  },
  {
    id: "thread",
    icon: MessageSquare,
    color: "text-rose-400",
    bg: "border-rose-500/20 bg-rose-500/10",
    title: "YouTube → X Thread",
    description: "Convert a long-form video concept into a viral X thread.",
    prompt:
      "I just published a YouTube video titled 'How I Grew to 100K Followers in 6 Months'. Convert the key points into a viral 10-tweet X thread with hooks, takeaways, and a CTA.",
  },
  {
    id: "ideas",
    icon: Lightbulb,
    color: "text-orange-400",
    bg: "border-orange-500/20 bg-orange-500/10",
    title: "Content Ideas",
    description: "Get 10 unique content ideas tailored to your niche and audience.",
    prompt:
      "Give me 10 unique content ideas for a creator who focuses on design, tech, and startup culture. Mix formats: carousels, reels, static posts, threads. Make them trend-aware and actionable.",
  },
  {
    id: "hook",
    icon: Wand2,
    color: "text-fuchsia-400",
    bg: "border-fuchsia-500/20 bg-fuchsia-500/10",
    title: "Hook Generator",
    description: "Craft scroll-stopping opening lines for any platform.",
    prompt:
      "Generate 8 scroll-stopping hooks for Instagram Reels about building a personal brand. Each hook should be under 10 words and create instant curiosity.",
  },
];

/* ─── Mock AI Responses ──────────────────────────────── */

const mockResponses: Record<string, string> = {
  caption: `🔥 **Here's your Instagram caption:**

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
#CreatorProductivity #ContentCreator #PersonalBrand #CreatorEconomy #SocialMediaTips #InstagramGrowth #BuildInPublic #ContentStrategy #DigitalCreator #ForgeAI`,

  repurpose: `Here's your content repurposed across 3 platforms:

---

## 📝 LinkedIn Article

**Title:** "5 Morning Habits That Doubled My Creative Output"

As creators, our mornings set the tone for everything. After testing dozens of routines over the past year, these 5 habits consistently moved the needle:

**1. Digital Detox (First 30 mins)** — No phone, no scrolling. This alone increased my focused output by 40%.

**2. Content Journaling** — 10 minutes of freewriting generates more ideas than 2 hours of "brainstorming."

**3. Batch Planning** — I review my content calendar every morning. Knowing exactly what to create eliminates decision fatigue.

**4. Movement Before Creation** — A 20-min walk primes the creative brain. Research backs this (Stanford, 2014).

**5. One Priority Task** — I identify the single highest-impact content task and complete it before anything else.

*What's your non-negotiable morning habit? Let me know below.*

---

## 🧵 X Thread

**1/7** Most creators burn out because their mornings are chaos. Here are 5 habits that doubled my creative output 🧵👇

**2/7** ☀️ **Digital Detox** — First 30 minutes: no phone. Your dopamine receptors will thank you. (+40% focused output)

**3/7** 📓 **Content Journaling** — 10 mins of freewriting > 2 hours of forced brainstorming. The best ideas come uncensored.

**4/7** 📋 **Batch Planning** — Review your content calendar every AM. Decision fatigue kills creators faster than burnout.

**5/7** 🏃 **Move Before Creating** — 20-min walk = better ideas. Stanford proved it.

**6/7** 🎯 **One Priority Task** — What's the single piece of content that moves the needle? Do that FIRST.

**7/7** The secret isn't working more hours. It's protecting the hours that matter most.

Follow for more creator frameworks. 🚀

---

## 🎬 YouTube Shorts Script (< 60s)

**[HOOK]** "This morning routine doubled my content output — in just 30 minutes."

**[BODY]** "Habit one: I don't touch my phone for the first 30 minutes. Habit two: I journal for 10 minutes — just stream-of-consciousness writing. Habit three: I review my content calendar so I know exactly what to create. Habit four: I go for a quick 20-minute walk. And habit five: I tackle the single most important content task FIRST. That's it. No magic. Just systems."

**[CTA]** "Follow for more creator productivity frameworks."`,

  calendar: `## 📅 7-Day Content Calendar (Tech/Startup Niche)

| Day | Platform | Type | Topic | Best Time |
|-----|----------|------|-------|-----------|
| **Mon** | LinkedIn | Text Post | "3 underrated tools every founder should know" | 9:00 AM |
| **Mon** | Instagram | Carousel | "Startup metrics that actually matter (5 slides)" | 12:30 PM |
| **Tue** | X | Thread (7 tweets) | "How I validated my SaaS idea in 48 hours" | 8:15 AM |
| **Tue** | YouTube Shorts | Short video | Quick tip: "One KPI every startup tracks wrong" | 5:00 PM |
| **Wed** | LinkedIn | Article | "Why most MVPs fail (and what to do instead)" | 9:00 AM |
| **Wed** | Instagram | Reel | Behind-the-scenes: building in public | 6:30 PM |
| **Thu** | X | Single tweet + image | Meme: startup culture hot take | 12:00 PM |
| **Thu** | Facebook | Video post | Repurpose Wednesday's LinkedIn article | 3:00 PM |
| **Fri** | Instagram | Story Series | "Friday founder AMA — ask me anything" | 11:00 AM |
| **Fri** | LinkedIn | Engagement post | "Best startup book you've read this year? 📚" | 8:30 AM |
| **Sat** | YouTube Shorts | Short video | Weekend productivity hack | 10:00 AM |
| **Sat** | X | Quote tweet chain | Curate 3 best startup tweets of the week | 2:00 PM |
| **Sun** | Instagram | Carousel | "Sunday planning: my content workflow in 5 steps" | 4:00 PM |

### 💡 Strategy Notes
- **Monday** = educational / value-driven (high-intent audience)
- **Mid-week** = engagement bait + hot takes (algorithm boost)
- **Friday** = community-driven (AMA, polls)
- **Weekend** = light, personal, planning content`,

  hashtags: `## 🏷️ Hashtag Research: SaaS Founder × Productivity

### 🟢 Tier 1 — High Reach (500K-5M posts)
These drive discoverability but are competitive:
1. #StartupLife
2. #Entrepreneur
3. #ProductivityTips
4. #SaaS
5. #FounderLife
6. #BusinessGrowth
7. #TechStartup

### 🟡 Tier 2 — Medium Reach (50K-500K posts)
Best balance of visibility and competition:
8. #SaaSFounder
9. #StartupCulture
10. #BuildInPublic
11. #IndieHacker
12. #ProductivityHacks
13. #StartupGrind
14. #FounderMindset

### 🔵 Tier 3 — Niche (5K-50K posts)
Lower volume but highly targeted audience:
15. #SaaSGrowth
16. #MicroSaaS
17. #FounderProductivity
18. #StartupTools
19. #TechFounder
20. #CreatorProductivity

### 📋 Recommended Mix per Post
Use **3 from Tier 1** + **4 from Tier 2** + **3 from Tier 3** for optimal reach-to-relevance ratio. Rotate every 3-4 posts to avoid shadowban risk.`,

  trends: `## 📊 Engagement Trend Analysis

### Platform Performance Summary (Last 30 Days)

**Instagram** — ⬆️ +18% engagement rate
- Reels outperforming carousels by 2.4×
- Best day: Tuesday & Thursday
- Peak time: 12:30 PM and 6:30 PM
- Top post: "5 Tools Every Creator Needs" (carousel) — 1,247 likes, 89 saves

**LinkedIn** — ⬆️ +32% impressions
- Text-only posts generating 3× more comments than image posts
- Articles getting 5× more profile visits than standard posts
- Best day: Monday & Wednesday
- Peak time: 9:00 AM

**X (Twitter)** — ⬇️ -8% engagement
- Threads still performing well (avg. 12K impressions)
- Single tweets declining — try adding images or polls
- Best day: Tuesday
- Peak time: 8:15 AM

### 🔑 Key Insights
1. **Double down on Instagram Reels** — they're your highest-ROI format right now
2. **LinkedIn is your sleeper hit** — 32% growth with minimal effort; consider increasing from 2→4 posts/week
3. **X needs a format refresh** — add more visual tweets, polls, and quote-tweet chains
4. **Cross-post strategically** — your LinkedIn articles can be repurposed into X threads within 10 minutes

### 📈 Recommended Posting Frequency
| Platform | Current | Recommended |
|----------|---------|-------------|
| Instagram | 4/week | 5/week (add 1 more Reel) |
| LinkedIn | 2/week | 4/week |
| X | 7/week | 5/week (quality > quantity) |`,

  thread: `## 🧵 X Thread: "How I Grew to 100K Followers in 6 Months"

---

**1/10** 🚀
6 months ago I had 2,400 followers.

Today I just crossed 100,000.

Here's the exact playbook I used — no paid ads, no viral luck, just systems.

🧵👇

**2/10** 📋 **The Content Operating System**

I didn't "post more." I built a system:
• Mon: Educational thread
• Tue-Thu: Atomic tweets (1 insight per tweet)
• Fri: Personal story
• Sat: Curated list
• Sun: Engagement bait

Consistency > creativity.

**3/10** 🎣 **The Hook Formula**

Every thread I wrote followed this structure:
• Line 1: Bold claim or surprising stat
• Line 2: "Here's how" or "Here's why"
• Line 3: Promise of value

80% of your growth comes from the first line.

**4/10** 🔄 **The Repurpose Engine**

Every piece of long-form content became 5 tweets:
• 1 thread
• 3 standalone insights
• 1 engagement question

One YouTube video = 2 weeks of X content.

**5/10** 🤝 **Strategic Engagement**

I spent 30 min/day engaging with accounts 2-3× my size.
Not "great post!" — actual thoughtful replies.

This drove 40% of my early follower growth.

**6/10** 📊 **Data-Driven Iteration**

Every Sunday I reviewed:
• Top 3 performing tweets → what pattern?
• Bottom 3 tweets → what to cut?
• Best posting time that week

I adjusted my strategy every single week.

**7/10** 🎯 **Niche Down, Then Expand**

Months 1-3: Only talked about productivity for creators
Months 4-6: Expanded to creator economy + startup culture

Narrow focus builds authority. Then you can broaden.

**8/10** 💡 **The Secret Nobody Talks About**

I replied to EVERY comment on my threads for the first 3 months.

The algorithm rewards conversations, not just likes.

My avg. reply rate was 85% — that's why my threads kept getting pushed.

**9/10** 🛠️ **Tools I Used**
• CreatorForge — scheduling + analytics
• Typeshare — thread formatting
• Shield — LinkedIn analytics
• Canva — quick visuals

Systems > talent, every time.

**10/10** 📌 **TL;DR**

1. Build a content system
2. Master hooks
3. Repurpose everything
4. Engage strategically
5. Review data weekly
6. Niche down first
7. Reply to everyone

Follow me for more creator growth frameworks.

♻️ RT the first tweet to help other creators.`,

  ideas: `## 💡 10 Content Ideas (Design × Tech × Startup)

### 📸 Instagram
1. **Carousel:** "The UI/UX checklist every SaaS founder ignores" — 8 slides with before/after examples
2. **Reel:** "I redesigned a viral app's landing page in 60 seconds" — screen recording timelapse with voiceover
3. **Static Post:** Infographic: "Startup funding stages explained in one image"

### 🧵 X (Twitter)
4. **Thread:** "7 design principles that turned my SaaS from $0 to $10K MRR" — storytelling + lessons
5. **Atomic tweet:** Hot take: "Your startup doesn't need a rebrand. It needs better copywriting." (engagement bait)

### 📝 LinkedIn
6. **Article:** "Why the best startups hire designers before developers" — thought leadership with data
7. **Text post:** "I asked 50 founders their biggest regret. 38 said the same thing..." (hook + carousel comment)

### 🎬 YouTube Shorts
8. **Short:** "3 Figma plugins that save me 10 hours/week" — quick demo format
9. **Short:** "POV: You're a designer at a startup during launch week" — relatable humor

### 📘 Facebook
10. **Video post:** "My design workflow: from idea to shipped feature in 48 hours" — repurpose from YouTube with captions

### 🗓️ Suggested Posting Order
Start with #4 (X thread) on Monday for maximum reach, then release #1 (Instagram carousel) Tuesday, and #6 (LinkedIn article) Wednesday. Stagger the rest throughout the week.`,

  hook: `## 🪝 8 Scroll-Stopping Hooks for Instagram Reels

### Personal Brand Hooks:

**1.** "Nobody tells you this about personal branding..."

**2.** "I was mass unfollowed after posting THIS."

**3.** "Stop building a brand. Build THIS instead."

**4.** "The personal brand mistake killing your growth."

**5.** "3 seconds to decide: scroll or follow?"

**6.** "Delete this from your bio immediately."

**7.** "I grew 50K followers with ONE content type."

**8.** "Your personal brand is lying to your audience."

---

### 💡 Why These Work
- **Under 10 words** — fast pattern interrupt
- **Curiosity gap** — the viewer NEEDS to know what comes next
- **Emotional trigger** — fear of loss, surprise, or contrarian angle
- **"You" language** — makes it feel personal and directed

### 📋 How to Use
- Speak the hook in the **first 1.5 seconds** of your Reel
- Add it as **on-screen text** simultaneously
- Pair with a **quick visual cut** or zoom for extra attention
- Test 2-3 hooks per week and track which format gets the best hook rate (% of viewers who watch past 3s)`,
};

const defaultResponse = `That's a great question! Let me analyze this based on your connected platforms and recent performance data.

**Here's what I'd recommend:**

1. **Content Strategy** — Focus on short-form video content this week. Your Reels and YouTube Shorts are averaging 2.4× more reach than static posts.

2. **Posting Schedule** — Your audience is most active:
   - Instagram: 12:30 PM & 6:30 PM
   - LinkedIn: 9:00 AM weekdays
   - X: 8:15 AM & 12:00 PM

3. **Quick Win** — Repurpose your top-performing post from last week into 3 platform-specific formats. This alone could generate 2-3 days of content.

4. **Engagement Boost** — Spend 15 minutes before and after each post engaging with similar creators. This signals the algorithm and builds community.

Want me to draft specific content for any of these strategies? Just let me know which platform you'd like to focus on! 🚀`;

/* ─── Typing effect hook ─────────────────────────────── */

function useTypingEffect(text: string, speed: number = 8) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return { displayed, done };
}

/* ─── Chat Message Component ─────────────────────────── */

function AiMessage({ text }: { text: string }) {
  const { displayed, done } = useTypingEffect(text, 6);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex gap-3 group">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 mt-0.5">
        <Bot className="h-3.5 w-3.5 text-violet-400" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="rounded-xl rounded-tl-none border border-foreground/[0.06] bg-foreground/[0.025] px-4 py-3">
          <div className="prose-invert text-[13px] leading-relaxed text-slate-300 whitespace-pre-wrap break-words">
            {done ? text : displayed}
            {!done && <span className="inline-block w-1.5 h-4 ml-0.5 bg-violet-400 animate-pulse rounded-sm" />}
          </div>
        </div>
        {done && (
          <div className="mt-1.5 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-500 hover:text-slate-300 hover:bg-foreground/[0.05] transition-colors"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function UserMessage({ text }: { text: string }) {
  return (
    <div className="flex gap-3 justify-end">
      <div className="max-w-[80%]">
        <div className="rounded-xl rounded-tr-none gradient-bg px-4 py-3">
          <p className="text-[13px] leading-relaxed text-white whitespace-pre-wrap">{text}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Workspace Component ───────────────────────── */

export function CopilotWorkspace() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const [toolkitOpen, setToolkitOpen] = useState(true);
  const [workspaceContext, setWorkspaceContext] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    async function loadWorkspaceContext() {
      try {
        const supabase = createClient();
        const { data: connections } = await supabase
          .from("social_connections")
          .select("platform, platform_username")
          .eq("is_active", true);

        if (connections && connections.length > 0) {
          const contextStr = `Connected platforms: ${connections.map(c => `${c.platform} (@${c.platform_username})`).join(", ")}.`;
          setWorkspaceContext(contextStr);
        } else {
          setWorkspaceContext("No social platforms are currently connected.");
        }
      } catch (err) {
        console.error("Error loading workspace context:", err);
      }
    }
    loadWorkspaceContext();
  }, []);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const sendMessage = useCallback(
    async (text: string, templateId?: string) => {
      if (!text.trim() || isTyping) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        text: text.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsTyping(true);

      try {
        const response = await fetch("/api/ai/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            prompt: text.trim(),
            context: workspaceContext 
          }),
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || data.reason || "Failed to generate AI response");
        }

        // Show a small "Demo Mode" note only if backend returns source: "mock"
        const responseText = data.text || "I couldn't generate a response. Please try again.";
        const isMock = data.source === "mock";
        const reason = data.reason || data.error || "Unknown error";

        const aiMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "ai",
          text: isMock ? `[Demo Mode: ${reason}] ${responseText}` : responseText,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMsg]);
      } catch (error: any) {
        const aiMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "ai",
          text: `⚠️ Forge AI Error: ${error.message || "Connection failure"}. Please check your Gemini API key in .env.local and restart the server.`,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMsg]);
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping, workspaceContext]
  );

  const handleTemplateClick = (template: PromptTemplate) => {
    setActiveTemplate(template.id);
    sendMessage(template.prompt, template.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setActiveTemplate(null);
    setIsTyping(false);
  };

  return (
    <div className="flex h-[calc(100vh-57px)] overflow-hidden">
      {/* ─── Left: AI Toolkit ────────────────────────── */}
      <div
        className={cn(
          "shrink-0 border-r border-foreground/[0.05] bg-[hsl(222,24%,7%)] transition-all duration-300 overflow-hidden",
          toolkitOpen ? "w-80" : "w-0"
        )}
      >
        <div className="flex h-full w-80 flex-col">
          {/* Toolkit header */}
          <div className="flex items-center justify-between border-b border-foreground/[0.05] px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-md gradient-bg">
                <Wand2 className="h-3 w-3 text-white" />
              </div>
              <span className="text-[13px] font-semibold text-white">Prompt Toolkit</span>
            </div>
            <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-400">
              {promptTemplates.length} templates
            </span>
          </div>

          {/* Template list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <p className="px-1 mb-2 text-[10px] uppercase tracking-widest text-slate-600">
              Pre-built generators
            </p>
            {promptTemplates.map((t) => (
              <button
                key={t.id}
                onClick={() => handleTemplateClick(t)}
                disabled={isTyping}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-all duration-200",
                  activeTemplate === t.id
                    ? "border-violet-500/30 bg-violet-500/[0.08]"
                    : "border-foreground/[0.05] bg-foreground/[0.02] hover:border-foreground/[0.12] hover:bg-foreground/[0.04]",
                  isTyping && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border", t.bg)}>
                    <t.icon className={cn("h-3.5 w-3.5", t.color)} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-white">{t.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{t.description}</p>
                  </div>
                </div>
              </button>
            ))}

            {/* Toolkit footer tip */}
            <div className="mt-4 rounded-xl border border-dashed border-foreground/[0.08] bg-foreground/[0.015] p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Sparkles className="h-3 w-3 text-violet-400" />
                <span className="text-[11px] font-medium text-slate-400">Pro tip</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Click any template to auto-fill the prompt, or type your own custom request in the chat.
                Forge AI adapts to your connected platforms and recent performance data.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Right: Chat Interface ───────────────────── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Chat header */}
        <div className="flex items-center justify-between border-b border-foreground/[0.05] px-5 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setToolkitOpen(!toolkitOpen)}
              className="rounded-lg border border-foreground/[0.06] bg-foreground/[0.03] p-1.5 text-slate-400 hover:text-white hover:bg-foreground/[0.06] transition-colors lg:hidden"
              title="Toggle toolkit"
            >
              <Wand2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setToolkitOpen(!toolkitOpen)}
              className="hidden lg:flex rounded-lg border border-foreground/[0.06] bg-foreground/[0.03] p-1.5 text-slate-400 hover:text-white hover:bg-foreground/[0.06] transition-colors"
              title="Toggle toolkit"
            >
              <Wand2 className="h-3.5 w-3.5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[14px] font-semibold text-white">Forge AI Copilot</h2>
                <span className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Online
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                AI-powered content intelligence for creators
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="flex items-center gap-1.5 rounded-lg border border-foreground/[0.06] bg-foreground/[0.03] px-3 py-1.5 text-[12px] text-slate-400 hover:text-white hover:bg-foreground/[0.06] transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                New chat
              </button>
            )}
          </div>
        </div>

        {/* Chat messages area */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {messages.length === 0 ? (
            /* ─── Empty state ─── */
            <div className="flex h-full flex-col items-center justify-center max-w-lg mx-auto text-center">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
                <Bot className="h-8 w-8 text-violet-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Welcome to Forge AI</h3>
              <p className="text-[13px] leading-relaxed text-slate-400 mb-8">
                Your AI-powered content copilot. Ask me anything about content strategy,
                captions, hashtags, scheduling, or use a prompt template from the toolkit.
              </p>

              {/* Quick start prompts */}
              <div className="w-full grid grid-cols-2 gap-2">
                {[
                  { text: "Suggest 5 content ideas for this week", icon: Lightbulb },
                  { text: "What's my best posting time today?", icon: Calendar },
                  { text: "Generate trending hashtags for my niche", icon: Hash },
                  { text: "Help me write a viral X thread", icon: MessageSquare },
                ].map((q) => (
                  <button
                    key={q.text}
                    onClick={() => sendMessage(q.text)}
                    className="flex items-center gap-2.5 rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] p-3 text-left transition-all hover:border-violet-500/20 hover:bg-violet-500/[0.04] group"
                  >
                    <q.icon className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-violet-400 transition-colors" />
                    <span className="text-[12px] leading-snug text-slate-400 group-hover:text-slate-300 transition-colors">
                      {q.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* ─── Message list ─── */
            <div className="space-y-5 max-w-3xl mx-auto">
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <UserMessage key={msg.id} text={msg.text} />
                ) : (
                  <AiMessage key={msg.id} text={msg.text} />
                )
              )}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10">
                    <Bot className="h-3.5 w-3.5 text-violet-400" />
                  </div>
                  <div className="rounded-xl rounded-tl-none border border-foreground/[0.06] bg-foreground/[0.025] px-4 py-3">
                    <div className="flex gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Chat input */}
        <div className="border-t border-foreground/[0.05] bg-[hsl(222,24%,6%)] px-5 py-4">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="flex items-end gap-3 rounded-xl border border-foreground/[0.08] bg-foreground/[0.03] p-2 focus-within:border-violet-500/30 transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Forge AI anything — content ideas, captions, strategy..."
                rows={1}
                className="flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] text-slate-200 placeholder:text-slate-600 outline-none"
                style={{ maxHeight: "120px" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = Math.min(target.scrollHeight, 120) + "px";
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg gradient-bg text-white disabled:opacity-30 transition-all hover:shadow-lg hover:shadow-violet-500/25"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-slate-600">
              Forge AI uses mock data for demo. Press Enter to send, Shift+Enter for new line.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
