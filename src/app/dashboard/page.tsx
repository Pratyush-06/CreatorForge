"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  MessageSquare,
  PenSquare,
  PlugZap,
  TrendingUp,
  Twitter,
  Users,
  Youtube,
  Send,
} from "lucide-react";

const DashboardChart = dynamic(() => import("@/components/dashboard/dashboard-chart"), { ssr: false });
import { KpiCard } from "@/components/dashboard/kpi-card";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { fetchAllAnalytics, AnalyticsData } from "@/lib/social/analytics";

/* ── mock data ── */

const PLATFORM_ICONS: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  instagram: { icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20", label: "Instagram" },
  twitter: { icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20", label: "X / Twitter" },
  youtube: { icon: Youtube, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: "YouTube" },
  linkedin: { icon: Linkedin, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", label: "LinkedIn" },
  facebook: { icon: Facebook, color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20", label: "Facebook" },
  telegram: { icon: Send, color: "text-sky-300", bg: "bg-sky-400/10 border-sky-400/20", label: "Telegram Bot" },
};

const quickActions = [
  { label: "New post", icon: PenSquare, href: "/dashboard/composer", color: "text-violet-400 bg-violet-500/10 border-violet-500/20" },
  { label: "Schedule", icon: CalendarDays, href: "/dashboard/scheduler", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { label: "Inbox", icon: MessageSquare, href: "/dashboard/inbox", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { label: "Analytics", icon: BarChart3, href: "/dashboard/analytics", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
];

export default function DashboardPage() {
  const [userName, setUserName] = useState("Creator");
  const [connectedPlatforms, setConnectedPlatforms] = useState<any[]>([]);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const supabase = createClient();
        
        // Load user name
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.user_metadata?.full_name) {
          setUserName(user.user_metadata.full_name.split(" ")[0]);
        } else {
          const stored = localStorage.getItem("cf_onboarding");
          if (stored) {
            const data = JSON.parse(stored);
            if (data.fullName) setUserName(data.fullName.split(" ")[0]);
          }
        }

        // Load connections
        const { data: connections } = await supabase
          .from("social_connections")
          .select("*")
          .eq("is_active", true);
        
        if (connections && connections.length > 0) {
          setIsLoadingAnalytics(true);
          
          // Initial formatted state with loading indicators
          const initial = connections.map((c: any) => ({
            ...PLATFORM_ICONS[c.platform],
            followers: "...",
            growth: "...",
            connected_as: c.platform_username,
            platform_key: c.platform
          })).filter((p: any) => p.icon);
          
          setConnectedPlatforms(initial);

          // Fetch real analytics
          const analytics = await fetchAllAnalytics(connections);
          
          const updated = initial.map(p => {
            const data = analytics.find(a => a.platform === p.platform_key);
            if (data) {
              return {
                ...p,
                followers: data.followers.toLocaleString(),
                growth: `${data.growthRate > 0 ? "+" : ""}${data.growthRate}%`
              };
            }
            return p;
          });

          setConnectedPlatforms(updated);
        }
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setIsLoadingAnalytics(false);
      }
    }
    loadData();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-full p-5 space-y-5">
      {/* Welcome banner */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            {greeting}, {userName} 👋
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-400">
            Here&apos;s what&apos;s happening across your channels today.
          </p>
        </div>
        <Link
          href="/dashboard/composer"
          className="hidden items-center gap-2 rounded-lg gradient-bg px-4 py-2 text-[13px] font-medium text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:scale-[1.02] transition-all sm:flex"
        >
          <PenSquare className="h-3.5 w-3.5" />
          New post
        </Link>
      </div>

      {/* Quick actions (mobile) */}
      <div className="grid grid-cols-4 gap-2 sm:hidden">
        {quickActions.map((a) => (
          <Link
            key={a.label}
            href={a.href}
            className={cn("flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center", a.color)}
          >
            <a.icon className="h-4 w-4" />
            <span className="text-[10px] font-medium">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* KPI cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={CalendarDays}
          iconColor="text-violet-400"
          iconBg="border-violet-500/20 bg-violet-500/10"
          label="Scheduled posts"
          value="32"
          sub="Across 5 platforms"
          trend="4 new"
          trendUp={true}
        />
        <KpiCard
          icon={MessageSquare}
          iconColor="text-emerald-400"
          iconBg="border-emerald-500/20 bg-emerald-500/10"
          label="Unread messages"
          value="12"
          sub="Avg reply time: 24m"
          trend="3 urgent"
          trendUp={false}
        />
        <KpiCard
          icon={TrendingUp}
          iconColor="text-blue-400"
          iconBg="border-blue-500/20 bg-blue-500/10"
          label="Engagement rate"
          value="+18.4%"
          sub="vs. last month"
          trend="18.4%"
          trendUp={true}
        />
        <KpiCard
          icon={Bot}
          iconColor="text-amber-400"
          iconBg="border-amber-500/20 bg-amber-500/10"
          label="AI drafts"
          value="42"
          sub="Generated this week"
          trend="12 today"
          trendUp={true}
        />
      </div>

      {/* Main Content Area */}
      <div className="grid gap-5">
        <div className="space-y-5">
          {/* Chart */}
          <div className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] p-4 sm:p-5">
            <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[13px] font-semibold text-white">Cross-platform engagement</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Total interactions by day — last 7 days</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet-500" />Instagram</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" />LinkedIn</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-500" />X</span>
              </div>
            </div>
            <DashboardChart />
          </div>

          {/* Activity Feed */}
          <ActivityFeed />
        </div>
      </div>

      {/* Connected platforms */}
      <div className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] p-4 sm:p-5">
        <div className="mb-4 flex flex-col items-start gap-2 sm:mb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <p className="text-[13px] font-semibold text-white">Connected platforms</p>
          <button className="flex items-center gap-1.5 text-[11px] text-violet-400 hover:text-violet-300 transition-colors">
            <PlugZap className="h-3 w-3" />
            Manage connections
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {connectedPlatforms.map((p) => (
            <div
              key={p.label}
              className={cn("rounded-xl border p-4 transition-all hover:scale-[1.02]", p.bg)}
            >
              <div className="flex items-center justify-between mb-3">
                <p.icon className={cn("h-5 w-5", p.color)} />
                <span className="flex h-1.5 w-1.5 items-center justify-center">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50"/>
                    <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400"/>
                  </span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{p.label}</p>
              <p className="text-[15px] font-semibold text-white">{p.followers}</p>
              <p className="text-[11px] text-emerald-400">{p.growth}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom quick actions (desktop) */}
      <div className="hidden sm:grid grid-cols-4 gap-3">
        {[
          { label: "New post", desc: "Compose & publish", icon: PenSquare, href: "/dashboard/composer", color: "text-violet-400", bg: "border-violet-500/20 bg-violet-500/[0.04] hover:bg-violet-500/[0.08]" },
          { label: "Schedule", desc: "Plan your calendar", icon: Clock, href: "/dashboard/scheduler", color: "text-blue-400", bg: "border-blue-500/20 bg-blue-500/[0.04] hover:bg-blue-500/[0.08]" },
          { label: "DM Inbox", desc: "12 unread messages", icon: MessageSquare, href: "/dashboard/inbox", color: "text-emerald-400", bg: "border-emerald-500/20 bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08]" },
          { label: "Team", desc: "Manage collaboration", icon: Users, href: "/dashboard/team", color: "text-amber-400", bg: "border-amber-500/20 bg-amber-500/[0.04] hover:bg-amber-500/[0.08]" },
        ].map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className={cn("flex items-center gap-3 rounded-xl border p-4 transition-all", action.bg)}
          >
            <action.icon className={cn("h-5 w-5 shrink-0", action.color)} />
            <div>
              <p className="text-[13px] font-medium text-white">{action.label}</p>
              <p className="text-[11px] text-slate-500">{action.desc}</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-slate-600" />
          </Link>
        ))}
      </div>

      {/* Notification badges row */}
      <div className="flex flex-wrap gap-2 pb-2">
        <div className="flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-300">
          <Bell className="h-3 w-3" />
          7 pending team approvals
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[11px] text-emerald-300">
          <CalendarDays className="h-3 w-3" />
          3 posts scheduled for today
        </div>
      </div>
    </div>
  );
}
