"use client";

import { useState } from "react";
import { Bot, RefreshCw, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const suggestions = [
  {
    id: 1,
    type: "content-idea",
    label: "Content idea",
    labelColor: "bg-violet-500/10 text-violet-400",
    text: "Post a day-in-the-life reel at 7:30 PM on Instagram — your audience engages 38% more with personal content on Tuesdays.",
  },
  {
    id: 2,
    type: "best-time",
    label: "Best time",
    labelColor: "bg-blue-500/10 text-blue-400",
    text: "Your next LinkedIn post should go live Wednesday 9:00 AM. Thought-leadership outperformed your baseline by 22% during that window.",
  },
  {
    id: 3,
    type: "hashtag",
    label: "Hashtag tip",
    labelColor: "bg-sky-500/10 text-sky-400",
    text: "Try #CreatorEconomy + #ContentStrategy on your next educational post — trending on X and LinkedIn with low-competition this week.",
  },
  {
    id: 4,
    type: "repurpose",
    label: "Repurpose",
    labelColor: "bg-emerald-500/10 text-emerald-400",
    text: "Your top Instagram post this week got 1.2k likes. Repurpose it as a LinkedIn carousel to reach your B2B audience.",
  },
];

const quickPrompts = [
  "Suggest 5 content ideas for this week",
  "What's my best-performing platform?",
  "Generate hashtags for a product launch",
  "When should I post on Instagram today?",
];

export function CopilotPanel() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [loading, setLoading] = useState(false);

  function sendMessage(text: string) {
    const msg = text || input.trim();
    if (!msg) return;

    setChat((prev) => [...prev, { role: "user", text: msg }]);
    setInput("");
    setLoading(true);

    // Mock AI response
    setTimeout(() => {
      setChat((prev) => [
        ...prev,
        {
          role: "ai",
          text: `Great question! Based on your recent performance data, I'd suggest focusing on short-form video content this week. Your Reels and YouTube Shorts are getting 2× more reach than static posts. Consider posting 3 short-form videos — one per platform — and using trending audio on Instagram. 🚀`,
        },
      ]);
      setLoading(false);
    }, 1200);
  }

  return (
    <div className="flex flex-col rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] overflow-hidden h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-foreground/[0.05] px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10">
            <Bot className="h-3.5 w-3.5 text-violet-400" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-white">AI Copilot</p>
            <p className="text-[10px] text-slate-500">Powered by Forge AI</p>
          </div>
        </div>
        <button className="rounded-md p-1.5 text-slate-500 hover:bg-foreground/[0.05] hover:text-slate-300 transition-colors">
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Suggestions scroll area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.length === 0 ? (
          <>
            <div className="flex items-center gap-1.5 mb-3">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <p className="text-[11px] uppercase tracking-widest text-slate-500">Today&apos;s suggestions</p>
            </div>
            {suggestions.map((s) => (
              <div
                key={s.id}
                className="rounded-lg border border-foreground/[0.05] bg-foreground/[0.02] p-3 hover:border-foreground/[0.1] transition-colors cursor-default"
              >
                <span className={cn("mb-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide", s.labelColor)}>
                  {s.label}
                </span>
                <p className="text-[12px] leading-relaxed text-slate-300">{s.text}</p>
              </div>
            ))}
          </>
        ) : (
          <div className="space-y-3">
            {chat.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed",
                    msg.role === "user"
                      ? "gradient-bg text-white"
                      : "border border-foreground/[0.05] bg-foreground/[0.03] text-slate-300"
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-1.5 px-1">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            )}
          </div>
        )}

        {/* Quick prompts */}
        {chat.length === 0 && (
          <div className="mt-4">
            <p className="mb-2 text-[10px] uppercase tracking-widest text-slate-600">Quick prompts</p>
            <div className="space-y-1.5">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="w-full rounded-lg border border-foreground/[0.05] bg-foreground/[0.02] px-3 py-2 text-left text-[12px] text-slate-400 transition-all hover:border-violet-500/20 hover:bg-violet-500/[0.04] hover:text-slate-300"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-foreground/[0.05] p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Forge AI anything…"
            className="flex-1 rounded-lg border border-foreground/[0.06] bg-foreground/[0.03] px-3 py-2 text-[12px] text-slate-200 placeholder:text-slate-600 outline-none focus:border-violet-500/30 focus:ring-0 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg gradient-bg text-white disabled:opacity-40 transition-opacity"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
