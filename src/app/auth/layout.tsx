import Link from "next/link";
import { BarChart3, CalendarDays, MessageSquareMore, Sparkles, Zap } from "lucide-react";

const highlights = [
  {
    icon: CalendarDays,
    color: "text-violet-400",
    bg: "border-violet-500/20 bg-violet-500/10",
    title: "Publishing pipeline",
    description: "Create, review, and schedule campaigns across every major creator channel.",
  },
  {
    icon: MessageSquareMore,
    color: "text-blue-400",
    bg: "border-blue-500/20 bg-blue-500/10",
    title: "Inbox control",
    description: "Bring DMs, comments, and mentions into one queue for faster response workflows.",
  },
  {
    icon: BarChart3,
    color: "text-emerald-400",
    bg: "border-emerald-500/20 bg-emerald-500/10",
    title: "Growth intelligence",
    description: "Surface cross-platform performance patterns and AI-backed publishing advice.",
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      {/* Left panel */}
      <div className="relative hidden overflow-hidden border-r border-foreground/[0.05] bg-[hsl(222,24%,6%)] lg:flex lg:flex-col lg:justify-between lg:p-10">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-[8%] top-[12%] h-64 w-64 rounded-full bg-violet-600/12 blur-[100px] animate-pulse-glow" />
          <div className="absolute bottom-[10%] right-[6%] h-64 w-64 rounded-full bg-blue-500/10 blur-[100px] animate-pulse-glow" style={{ animationDelay: "2s" }} />
          <div className="dot-grid absolute inset-0 opacity-[0.3]" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg shadow-md shadow-violet-500/30">
              <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-tight text-white">
              Creator<span className="gradient-text">Forge</span>
            </span>
          </Link>
        </div>

        {/* Copy + features */}
        <div className="relative z-10 max-w-md space-y-8">
          <div>
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-[11px] text-violet-300">
              <Sparkles className="h-3 w-3" />
              Authentication & onboarding
            </div>
            <h2 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white">
              Your creator workspace awaits.
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-slate-400">
              Sign in to access your unified dashboard — publishing, inbox, analytics, and Forge AI, all in one place.
            </p>
          </div>

          <div className="space-y-3">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-3.5 rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] p-4">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${item.bg}`}>
                  <item.icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-white">{item.title}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-slate-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-slate-600">&copy; 2026 CreatorForge. Social media operations, unified.</p>
      </div>

      {/* Right panel: auth form */}
      <div className="flex items-center justify-center bg-[hsl(222,24%,6%)] px-6 py-10 sm:px-10">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
