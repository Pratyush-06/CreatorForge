"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, BarChart3, Download, Users, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Dynamically import Recharts to avoid SSR errors
const FollowerGrowthChart = dynamic(
  () => import("@/components/dashboard/analytics-charts").then((mod) => mod.FollowerGrowthChart),
  { ssr: false, loading: () => <div className="h-[300px] w-full animate-pulse rounded-xl bg-foreground/[0.02]" /> }
);

const EngagementBarChart = dynamic(
  () => import("@/components/dashboard/analytics-charts").then((mod) => mod.EngagementBarChart),
  { ssr: false, loading: () => <div className="h-[300px] w-full animate-pulse rounded-xl bg-foreground/[0.02]" /> }
);

const timeframes = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "3 months" },
  { id: "1y", label: "1 year" },
];

interface AnalyticsData {
  platform: string;
  followers: number;
  engagement: number;
  impressions: number;
  posts: number;
  growthRate: number;
  topPost?: {
    id: string;
    title: string;
    views: number;
    likes: number;
  };
}

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState("30d");
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      setLoading(true);
      const response = await fetch("/api/analytics");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load analytics");
      }

      setAnalytics(data.analytics || []);
    } catch (err: any) {
      console.error("Analytics error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const totalFollowers = analytics.reduce((sum, a) => sum + a.followers, 0);
  const totalEngagement = analytics.reduce((sum, a) => sum + a.engagement, 0);
  const totalImpressions = analytics.reduce((sum, a) => sum + a.impressions, 0);
  const totalPosts = analytics.reduce((sum, a) => sum + a.posts, 0);
  const avgReach = totalPosts > 0 ? Math.round(totalImpressions / totalPosts) : 0;
  const avgGrowth = analytics.length > 0 ? analytics.reduce((sum, a) => sum + a.growthRate, 0) / analytics.length : 0;

  return (
    <div className="flex h-full flex-col p-6 max-w-6xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-2">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Analytics</h2>
          <p className="text-[13px] text-slate-400">Track and compare your cross-platform performance</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] p-1">
            {timeframes.map((tf) => (
              <button
                key={tf.id}
                onClick={() => setTimeframe(tf.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors",
                  timeframe === tf.id
                    ? "bg-foreground/[0.08] text-white"
                    : "text-slate-400 hover:bg-foreground/[0.04] hover:text-slate-300"
                )}
              >
                {tf.label}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-2 text-[12px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-colors">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* KPI Row */}
      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Audience", value: totalFollowers.toLocaleString(), trend: `+${avgGrowth.toFixed(1)}%`, bg: "bg-blue-500/10 border-blue-500/20", color: "text-blue-400" },
            { label: "Total Engagements", value: totalEngagement.toLocaleString(), trend: "+12.1%", bg: "bg-emerald-500/10 border-emerald-500/20", color: "text-emerald-400" },
            { label: "Total Impressions", value: totalImpressions.toLocaleString(), trend: "+8.4%", bg: "bg-amber-500/10 border-amber-500/20", color: "text-amber-400" },
            { label: "Avg. Reach / Post", value: avgReach.toLocaleString(), trend: "+5.2%", bg: "bg-pink-500/10 border-pink-500/20", color: "text-pink-400" },
          ].map((kpi, idx) => (
          <div key={idx} className="rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02] p-5">
            <div className="flex items-center justify-between mb-3">
              <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg border", kpi.bg)}>
                <Users className={cn("h-4 w-4", kpi.color)} />
              </span>
              <span className={cn("flex items-center gap-1 text-[11px] font-medium", kpi.trend.startsWith("+") ? "text-emerald-400" : "text-red-400")}>
                <ArrowUpRight className={cn("h-3 w-3", kpi.trend.startsWith("-") && "rotate-90")} />
                {kpi.trend}
              </span>
            </div>
            <p className="text-[12px] text-slate-400 uppercase tracking-widest">{kpi.label}</p>
            <p className="mt-1 text-2xl font-semibold text-white">{kpi.value}</p>
          </div>
        ))}
        </div>
      )}

      {/* Charts Grid */}
      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-2">
        {/* Growth Chart */}
        <div className="rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02] p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-[14px] font-semibold text-white">Audience Growth</p>
              <p className="text-[11px] text-slate-400 mt-1">Total followers across platforms over time</p>
            </div>
            <BarChart3 className="h-4 w-4 text-slate-500" />
          </div>
          <FollowerGrowthChart />
        </div>

        {/* Engagement Comparison */}
        <div className="rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02] p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-[14px] font-semibold text-white">Platform Performance</p>
              <p className="text-[11px] text-slate-400 mt-1">Comparing reach and engagement across networks</p>
            </div>
            <BarChart3 className="h-4 w-4 text-slate-500" />
          </div>
          <EngagementBarChart />
        </div>
        </div>
      )}

      {/* Top Posts Table */}
      {!loading && !error && analytics.length > 0 && (
        <div className="rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02] overflow-hidden">
        <div className="border-b border-foreground/[0.05] p-5">
          <p className="text-[14px] font-semibold text-white">Top Performing Content</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-foreground/[0.01] text-[11px] uppercase tracking-widest text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium border-b border-foreground/[0.05]">Post</th>
                <th className="px-5 py-3 font-medium border-b border-foreground/[0.05]">Platform</th>
                <th className="px-5 py-3 font-medium border-b border-foreground/[0.05]">Engagements</th>
                <th className="px-5 py-3 font-medium border-b border-foreground/[0.05]">Reach</th>
                <th className="px-5 py-3 font-medium border-b border-foreground/[0.05]">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {analytics
                .filter(a => a.topPost)
                .map((a, i) => {
                  const post = a.topPost!;
                  const rate = post.views > 0 ? ((post.likes / post.views) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={i} className="hover:bg-foreground/[0.02] transition-colors">
                      <td className="px-5 py-4 font-medium text-slate-200">{post.title}</td>
                      <td className="px-5 py-4 text-slate-400 capitalize">{a.platform}</td>
                      <td className="px-5 py-4 text-emerald-400 font-medium">{post.likes.toLocaleString()}</td>
                      <td className="px-5 py-4 text-slate-300">{post.views.toLocaleString()}</td>
                      <td className="px-5 py-4 text-slate-400">{rate}%</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        </div>
      )}
    </div>
  );
}
