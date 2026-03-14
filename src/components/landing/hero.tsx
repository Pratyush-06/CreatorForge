import { ArrowRight, Facebook, Instagram, Linkedin, Sparkles, Twitter, Youtube, TrendingUp, MessageSquare, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const platforms = [
  { icon: Instagram, label: "Instagram", meta: "Posts · Reels · DMs" },
  { icon: Twitter, label: "X / Twitter", meta: "Threads · Mentions" },
  { icon: Youtube, label: "YouTube", meta: "Videos · Shorts" },
  { icon: Linkedin, label: "LinkedIn", meta: "B2B · Lead gen" },
  { icon: Facebook, label: "Facebook", meta: "Pages · Messenger" },
];

const stats = [
  { value: "5×", label: "Platforms unified" },
  { value: "1", label: "Shared inbox" },
  { value: "AI", label: "Forge AI copilot" },
];

export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-14">
      {/* Background decorations - minimal dot grid only */}
      <div className="pointer-events-none absolute inset-0 select-none">
        <div className="dot-grid absolute inset-0 opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(240,4%,5%)] via-transparent to-transparent" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:px-8 lg:py-0">
        {/* ── Left column ── */}
        <div className="flex flex-col justify-center space-y-8 pt-8 text-center lg:text-left">
          {/* Eyebrow badge */}
          <div className="animate-fade-in opacity-0">
            <Badge variant="gradient" className="inline-flex gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="h-3 w-3" />
              Forge AI-powered creator OS
            </Badge>
          </div>

          {/* Heading */}
          <div className="animate-fade-in-d1 opacity-0 space-y-4">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-5xl xl:text-6xl leading-[1.1]">
              Run your creator<br className="hidden lg:block" /> business from{" "}
              <span className="text-white">one command center</span>
            </h1>
            <p className="mx-auto max-w-lg text-base leading-7 text-slate-400 lg:mx-0 lg:text-lg">
              CreatorForge brings publishing, DMs, analytics, team collaboration, and AI content tools into one unified dashboard — no tab switching.
            </p>
          </div>

          {/* CTA row */}
          <div className="animate-fade-in-d2 opacity-0 flex flex-col items-center gap-3 sm:flex-row lg:items-start pt-2">
            <a href="/dashboard" className={cn(buttonVariants({ variant: "default", size: "lg" }), "bg-foreground text-black hover:bg-foreground/90 font-medium")}>
              Start for free
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </a>
            <a href="#workspace" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              See how it works
            </a>
          </div>

          {/* Stats row */}
          <div className="animate-fade-in-d3 opacity-0 flex items-center gap-6 justify-center lg:justify-start">
            {stats.map((s, i) => (
              <div key={i} className="text-center lg:text-left">
                <p className="font-display text-2xl font-semibold text-white">{s.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Platform pills */}
          <div className="animate-fade-in-d4 opacity-0 pt-4">
            <p className="mb-4 text-[11px] uppercase tracking-widest text-slate-400 font-medium text-center lg:text-left">
              Integrates seamlessly with
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 lg:justify-start">
              {platforms.map((p) => (
                <div
                  key={p.label}
                  className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-sm transition-colors hover:bg-white/[0.04]"
                >
                  <p.icon className="h-4 w-4 text-slate-400" />
                  <span className="text-[13px] font-medium text-slate-300">{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right column: Dashboard Mockup ── */}
        <div className="animate-fade-in-d2 relative opacity-0 mt-12 lg:mt-24">
          {/* App shell */}
          <div className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-[hsl(240,4%,5%)] shadow-2xl shadow-black/80">
            {/* Window title bar */}
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
              </div>

              <p className="text-[11px] text-slate-400 font-medium">CreatorForge — Workspace</p>
              <Badge variant="success" className="text-[10px] px-2 py-0.5">● Live</Badge>
            </div>

            {/* App body: top tabs + main */}
            <div className="flex flex-col">
              {/* Top Tabs */}
              <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-3 pt-3 pb-0 overflow-x-auto no-scrollbar">
                {[
                  { label: "Overview", active: true },
                  { label: "Composer", active: false },
                  { label: "Scheduler", active: false },
                  { label: "Inbox", active: false },
                  { label: "AI Copilot", active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={"px-3 py-2 text-[12px] font-medium transition-all duration-150 relative cursor-pointer " + (item.active ? "text-white" : "text-slate-400 hover:text-white")}
                  >
                    {item.label}
                    {item.active && (
                      <div className="absolute left-0 right-0 bottom-0 h-0.5 bg-violet-500 rounded-t-full" />
                    )}
                  </div>
                ))}
              </div>

              {/* Main content */}
              <div className="flex-1 space-y-4 p-4 min-w-0 bg-white/[0.01]">
                {/* KPI row */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Engagement", value: "+18.4%", sub: "vs last month" },
                    { label: "Inbox SLA", value: "24m", sub: "avg reply time" },
                    { label: "AI drafts", value: "42", sub: "this week" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-xl border border-white/[0.06] bg-[hsl(240,4%,5%)] p-3.5 shadow-sm">
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <p className="text-[10.5px] text-slate-400 font-medium tracking-wide uppercase">{kpi.label}</p>
                      </div>
                      <p className="text-xl font-semibold text-white">{kpi.value}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Lower row: Chart + Inbox */}
                <div className="grid md:grid-cols-2 gap-3">
                  {/* Chart card */}
                  <div className="rounded-xl border border-white/[0.06] bg-[hsl(240,4%,5%)] p-4 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                      <p className="text-[12px] font-medium text-white">Cross-platform engagement</p>
                    </div>
                    <div className="flex h-24 items-end gap-2.5">
                      {[42, 58, 46, 74, 61, 78, 87].map((v, i) => (
                        <div key={i} className="flex flex-1 flex-col items-center gap-2">
                          <div
                            className="w-full rounded-t-sm bg-violet-500"
                            style={{
                              height: `${v}px`,
                              opacity: 0.4 + i * 0.1,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Inbox preview */}
                  <div className="rounded-xl border border-white/[0.06] bg-[hsl(240,4%,5%)] p-3 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[12px] font-medium text-white">Unified inbox</p>
                      <Badge variant="warning" className="text-[9px] px-1.5 py-0.5 font-bold">12 new</Badge>
                    </div>
                    <div className="space-y-2">
                      {[
                        { src: "Instagram", msg: "New comment on your reel", time: "2m" },
                        { src: "LinkedIn", msg: "Lead replied to our latest post", time: "9m" },
                      ].map((item) => (
                        <div
                          key={item.msg}
                          className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2.5"
                        >
                          <div>
                            <p className="text-[11.5px] font-medium text-white">{item.msg}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{item.src}</p>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">{item.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}