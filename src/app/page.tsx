import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Brain,
  CalendarDays,
  CheckCircle2,
  Facebook,
  Github,
  Globe,
  Inbox,
  Instagram,
  Layers3,
  Linkedin,
  MessageSquareMore,
  Rocket,
  Sparkles,
  Star,
  Twitter,
  Users,
  WandSparkles,
  Workflow,
  Youtube,
  Zap,
} from "lucide-react";

/* ─── Data ─────────────────────────────────────────────────── */

const features = [
  {
    icon: Brain,
    title: "AI Creator Copilot",
    description: "Generate captions, hashtags, posting-time recommendations, thumbnail ideas, and content direction — powered by Forge AI.",
  },
  {
    icon: CalendarDays,
    title: "Post Composer & Scheduler",
    description: "Create once, publish across Instagram, X, Facebook, and LinkedIn with visual scheduling and approval workflows.",
  },
  {
    icon: Inbox,
    title: "Unified DM Inbox",
    description: "Handle messages from every connected channel in one support-style inbox for faster, team-friendly response workflows.",
  },
  {
    icon: BellRing,
    title: "Unified Notifications",
    description: "See comments, mentions, and reactions from every connected channel in one real-time, prioritised feed.",
  },
  {
    icon: BarChart3,
    title: "Cross-Platform Analytics",
    description: "Track likes, comments, shares, impressions, and follower growth with clean visual dashboards across all platforms.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Invite owners, managers, and editors with role-based workflows for approvals, assignments, and shared reporting.",
  },
];

const platforms = [
  { name: "Instagram", icon: Instagram, detail: "Posts · Reels · DMs · Insights" },
  { name: "X / Twitter", icon: Twitter, detail: "Mentions · Inbox · Scheduling" },
  { name: "YouTube", icon: Youtube, detail: "Video analytics · Comments" },
  { name: "LinkedIn", icon: Linkedin, detail: "B2B audience · Engagement" },
  { name: "Facebook", icon: Facebook, detail: "Page posts · Messenger" },
];

const roadmap = [
  {
    step: "01",
    name: "Audience Growth",
    status: "Live now",
    statusVariant: "secondary" as const,
    description: "Identify, engage, and convert your ideal followers with cross-platform analytics.",
    items: ["Follower demographics", "Cross-platform trends", "Engagement tracking", "Exportable reports"],
    cta: "Explore Analytics",
    ctaVariant: "secondary" as const,
  },
  {
    step: "02",
    name: "Unified Workspace",
    status: "Included",
    statusVariant: "default" as const,
    description: "Manage all your publishing, comments, and DMs from a single powerful dashboard.",
    items: ["Multi-platform composer", "Visual drag-and-drop calendar", "Unified team inbox", "Notification routing"],
    cta: "See Dashboard",
    ctaVariant: "default" as const,
    highlight: true,
  },
  {
    step: "03",
    name: "AI Content Engine",
    status: "Pro feature",
    statusVariant: "secondary" as const,
    description: "Draft captions, predict best posting times, and repurpose content automatically.",
    items: ["Auto-generate captions", "Hashtag intelligence", "Best-time-to-post AI", "Content repurposing"],
    cta: "Learn more",
    ctaVariant: "outline" as const,
  },
];

/* ─── Page ──────────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <main className="relative overflow-x-hidden">
      <Navbar />
      <Hero />

      {/* ── Features ──────────────────────────────────────── */}
      <section id="features" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* heading */}
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-6">
              <Zap className="h-3 w-3" />
              Why CreatorForge
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl leading-[1.2]">
              Replace five creator tools with{" "}
              <span className="text-white">one operating system</span>
            </h2>
            <p className="mt-5 text-slate-400 leading-relaxed max-w-xl mx-auto text-[15px]">
              The platform is designed to unify publishing, communication, AI creation, analytics, and collaboration for creators and social teams.
            </p>
          </div>

          {/* feature cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card
                key={f.title}
                className="group border-white/[0.08] bg-[#0F0F10] transition-colors hover:bg-white/[0.02]"
              >
                <CardHeader className="p-6 pb-4">
                  <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                    <f.icon className="h-4.5 w-4.5 text-slate-300 group-hover:text-white transition-colors" />
                  </div>
                  <CardTitle className="text-base font-semibold text-white">{f.title}</CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6 pt-0">
                  <CardDescription className="text-sm text-slate-400 leading-relaxed font-medium">
                    {f.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Workspace ─────────────────────────────────────── */}
      <section id="workspace" className="relative py-24 sm:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            {/* Left: copy */}
            <div className="space-y-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-6">
                  <Globe className="h-3 w-3" />
                  Workspace
                </span>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl leading-[1.2]">
                  A dashboard built for{" "}
                  <span className="text-white">daily operations</span>
                </h2>
                <p className="mt-5 text-slate-400 leading-relaxed text-[15px]">
                  CreatorForge is structured like a real operating workspace — not just a scheduling tool. Teams move from planning to replies to analytics without context switching.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: Layers3,
                    title: "Connected account control",
                    desc: "Track the health, status, and publishing access of every connected platform.",
                  },
                  {
                    icon: Workflow,
                    title: "Approval-friendly workflows",
                    desc: "Assign posts, review drafts, and keep campaigns moving with clear team ownership.",
                  },
                  {
                    icon: MessageSquareMore,
                    title: "Inbox-style communication layer",
                    desc: "Handle comments, DMs, and mentions from one customer-support style queue.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5 transition-colors hover:bg-white/[0.025]">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                      <item.icon className="h-4.5 w-4.5 text-slate-300" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-1 text-[13.5px] font-medium text-slate-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: command center widget */}
            <div className="rounded-xl border border-white/[0.1] bg-[hsl(240,4%,5%)] overflow-hidden shadow-2xl shadow-black/80">
              <div className="border-b border-white/[0.06] px-6 py-5">
                <p className="font-display text-base font-semibold text-white">Daily command center</p>
                <p className="mt-1 text-[13px] font-medium text-slate-400">An opinionated SaaS dashboard for creators, editors, and managers.</p>
              </div>
              <div className="grid gap-3 p-6 sm:grid-cols-2">
                {/* KPI tiles */}
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.015] p-5">
                  <p className="text-[10px] uppercase tracking-widest font-medium text-slate-400">Scheduled</p>
                  <p className="mt-3 text-3xl font-semibold text-white">32</p>
                  <p className="mt-1.5 text-[12px] font-medium text-slate-400">Posts waiting across five channels</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.015] p-5">
                  <p className="text-[10px] uppercase tracking-widest font-medium text-slate-400">Pending review</p>
                  <p className="mt-3 text-3xl font-semibold text-white">7</p>
                  <p className="mt-1.5 text-[12px] font-medium text-slate-400">Team approvals in progress</p>
                </div>

                {/* Workflow progress */}
                <div className="sm:col-span-2 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">This week&apos;s workflow</p>
                    <span className="text-[10px] uppercase tracking-widest font-medium text-slate-400">Mon–Sun</span>
                  </div>
                  <div className="space-y-4">
                    {[
                      ["Content planning", 78],
                      ["Asset approvals", 55],
                      ["DM follow-ups", 90],
                      ["Reporting exports", 38],
                    ].map(([label, pct]) => (
                      <div key={String(label)}>
                        <div className="mb-2 flex items-center justify-between text-[12px] font-medium">
                          <span className="text-slate-400">{label}</span>
                          <span className="text-slate-300">{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-violet-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Analytics ─────────────────────────────────────── */}
      <section id="analytics" className="relative py-24 sm:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-6">
              <BarChart3 className="h-3 w-3" />
              Analytics layer
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl leading-[1.2]">
              See which platform actually{" "}
              <span className="text-white">drives performance</span>
            </h2>
            <p className="mt-5 text-[15px] font-medium text-slate-400 leading-relaxed max-w-xl mx-auto">
              CreatorForge combines channel-level engagement, reach, impressions, and growth into one comparison dashboard.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Engagement chart */}
            <Card className="border-white/[0.08] bg-white/[0.015]">
              <CardHeader className="p-6">
                <CardTitle className="text-base font-semibold">Engagement comparison</CardTitle>
                <CardDescription className="font-medium mt-1">Performance momentum across your major social channels.</CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-6 pt-0 space-y-5">
                {[
                  { label: "YouTube views", value: 91 },
                  { label: "Instagram reach", value: 86 },
                  { label: "LinkedIn engagement", value: 74 },
                  { label: "X impressions", value: 68 },
                ].map(({ label, value }, i) => (
                  <div key={label}>
                    <div className="mb-2 flex items-center justify-between text-[13px] font-medium">
                      <span className="text-slate-400">{label}</span>
                      <span className="text-white">{value}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-violet-600"
                        style={{ width: `${value}%`, opacity: 1 - i * 0.15 }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* AI insight card */}
            <Card className="border-white/[0.08] bg-white/[0.015]">
              <CardHeader className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                  <Sparkles className="h-4.5 w-4.5 text-slate-300" />
                </div>
                <CardTitle className="text-base font-semibold">AI insight prompts</CardTitle>
                <CardDescription className="font-medium mt-1">RAG-style questions this product will answer.</CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-6 pt-0 space-y-3">
                {[
                  "What type of posts perform best on my Instagram?",
                  "Which day drove the highest LinkedIn engagement?",
                  "What should I post this week based on trends?",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-[13px] font-medium text-slate-300 leading-relaxed"
                  >
                    {item}
                  </div>
                ))}
                <a
                  href="#roadmap"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4 flex w-full h-9 text-[13px] font-medium bg-white/[0.02] hover:bg-white/[0.04]")}
                >
                  View product roadmap
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Platforms ────────────────────────────────────── */}
      <section id="platforms" className="relative py-24 sm:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-6">
              <Globe className="h-3 w-3" />
              Platform coverage
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl leading-[1.2]">
              Connect the platforms that matter
            </h2>
            <p className="mt-5 text-[15px] font-medium text-slate-400 leading-relaxed max-w-xl mx-auto">
              CreatorForge is built for multi-channel growth so your team can operate from one control center.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {platforms.map((p) => (
              <div
                key={p.name}
                className="flex flex-col items-center gap-4 rounded-xl border border-white/[0.08] bg-white/[0.015] p-6 text-center transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-white/[0.08] bg-white/[0.02]">
                  <p.icon className="h-5 w-5 text-slate-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{p.name}</p>
                  <p className="mt-1 text-[11.5px] font-medium text-slate-400">{p.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI Workflow ──────────────────────────────────── */}
      <section className="relative py-24 sm:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-6">
                <Brain className="h-3 w-3" />
                AI workflow
              </span>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl leading-[1.2]">
                Forge AI-powered content &amp;{" "}
                <span className="text-white">publishing assistant</span>
              </h2>
              <p className="mt-5 text-[15px] font-medium text-slate-400 leading-relaxed">
                AI-assisted creation, smarter timing, and performance prediction — built directly into your publishing workflow.
              </p>
            </div>
            <a
              href="#cta"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0 h-9 px-4 text-[13px] font-medium bg-white/[0.02] hover:bg-white/[0.04]")}
            >
              Join the waitlist
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </a>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Caption generator */}
            <Card className="border-white/[0.08] bg-white/[0.015]">
              <CardHeader className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                  <WandSparkles className="h-4.5 w-4.5 text-slate-300" />
                </div>
                <CardTitle className="text-base font-semibold">AI caption generator</CardTitle>
                <CardDescription className="font-medium mt-1">Generate captions, hashtags, and tone variations per platform.</CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-6 pt-0 space-y-4">
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-4 text-[12.5px] font-medium text-slate-400 font-mono leading-relaxed space-y-1">
                  <div><span className="text-slate-300">Topic:</span> creator monetization</div>
                  <div><span className="text-slate-300">Tone:</span> bold, informative</div>
                  <div><span className="text-slate-300">Platform:</span> Instagram</div>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 rounded-full bg-white/[0.08]" />
                  <div className="h-1.5 w-10/12 rounded-full bg-white/[0.06]" />
                  <div className="h-1.5 w-8/12 rounded-full bg-white/[0.06]" />
                </div>
              </CardContent>
            </Card>

            {/* Best time */}
            <Card className="border-white/[0.08] bg-white/[0.015]">
              <CardHeader className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                  <CalendarDays className="h-4.5 w-4.5 text-slate-300" />
                </div>
                <CardTitle className="text-base font-semibold">Best time recommendations</CardTitle>
                <CardDescription className="font-medium mt-1">Use engagement history to suggest when drafts should go live.</CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-6 pt-0 space-y-4">
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-4 text-[13px] font-medium text-slate-300 leading-relaxed">
                  Publish this carousel on LinkedIn tomorrow at 9:00 AM — similar posts outperformed your baseline by 22%.
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 w-11/12 rounded-full bg-white/[0.08]" />
                  <div className="h-1.5 w-9/12 rounded-full bg-white/[0.06]" />
                </div>
              </CardContent>
            </Card>

            {/* Performance prediction */}
            <Card className="border-white/[0.08] bg-white/[0.015]">
              <CardHeader className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                  <BarChart3 className="h-4.5 w-4.5 text-slate-300" />
                </div>
                <CardTitle className="text-base font-semibold">Performance prediction</CardTitle>
                <CardDescription className="font-medium mt-1">Forecast expected engagement and likely channel fit before publishing.</CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-6 pt-0 space-y-4">
                {[
                  { label: "Instagram", pct: 74 },
                  { label: "LinkedIn", pct: 58 },
                  { label: "YouTube", pct: 90 },
                  { label: "X / Twitter", pct: 66 },
                ].map(({ label, pct }, i) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="w-16 text-[11.5px] font-medium text-slate-400 shrink-0">{label}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-violet-600"
                        style={{ width: `${pct}%`, opacity: 1 - i * 0.15 }}
                      />
                    </div>
                    <span className="text-[11.5px] font-medium text-slate-400">{pct}%</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Roadmap ──────────────────────────────────────── */}
      <section id="roadmap" className="relative py-24 sm:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-6">
              <Rocket className="h-3 w-3" />
              Features & Tools
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl leading-[1.2]">
              Everything you need to scale
            </h2>
            <p className="mt-5 text-[15px] font-medium text-slate-400 leading-relaxed max-w-xl mx-auto">
              CreatorForge isn't just a scheduling tool. It's a comprehensive operating system designed to give creators leverage, save time, and maximize engagement.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {roadmap.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "relative rounded-xl border p-7 transition-colors",
                  plan.highlight
                    ? "border-white/[0.12] bg-white/[0.04]"
                    : "border-white/[0.06] bg-white/[0.015]"
                )}
              >
                <div className="mb-6 flex items-start justify-between">
                  <div>
                    <span className="font-display text-4xl font-bold text-white/[0.08] tracking-tighter">{plan.step}</span>
                    <p className="font-display text-xl font-semibold text-white mt-1">{plan.name}</p>
                  </div>
                  <Badge variant={plan.statusVariant} className={cn("px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider", plan.highlight ? "bg-foreground text-black" : "")}>
                    {plan.status}
                  </Badge>
                </div>

                <p className="mb-6 text-[13.5px] font-medium text-slate-400 leading-relaxed h-10">{plan.description}</p>

                <ul className="mb-8 space-y-3">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[13px] font-medium text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      {item}
                    </li>
                  ))}
                </ul>

                <a
                  href={plan.highlight ? "#cta" : "#features"}
                  className={cn(
                    buttonVariants({ variant: plan.ctaVariant }),
                    "flex w-full justify-center h-10 text-[13px] font-medium",
                    plan.highlight ? "bg-foreground text-black hover:bg-foreground/90" : "bg-white/[0.02] hover:bg-white/[0.04]"
                  )}
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section id="cta" className="relative py-24 sm:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-300 mb-8">
            <Star className="h-3 w-3" />
            Ready to scale?
          </div>
          <h3 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl leading-[1.1]">
            Start building your <span className="text-white">audience today</span>
          </h3>
          <p className="mx-auto mt-6 max-w-xl text-[15px] font-medium text-slate-400 leading-relaxed">
            Join thousands of creators who are using CreatorForge to manage their social presence without the burnout.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <a href="/dashboard" className={cn(buttonVariants({ variant: "default", size: "lg" }), "bg-foreground text-black hover:bg-foreground/90 font-medium px-8 h-12")}>
              Start for free
            </a>
            <a href="#workspace" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "font-medium px-8 h-12 bg-white/[0.02] hover:bg-white/[0.04]")}>
              Explore tools
            </a>
          </div>

          {/* Bottom social proof */}
          <div className="mt-20 flex items-center justify-center gap-8 border-t border-white/[0.06] pt-8">
            <div className="flex items-center gap-2 text-slate-400 font-medium text-[13px]">
              <Github className="h-4 w-4" />
              Open source friendly
            </div>
            <div className="flex items-center gap-2 text-slate-400 font-medium text-[13px]">
              <Zap className="h-4 w-4" />
              Forge AI powered
            </div>
            <div className="flex items-center gap-2 text-slate-400 font-medium text-[13px]">
              <Users className="h-4 w-4" />
              Built for teams
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
