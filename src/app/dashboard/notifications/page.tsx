"use client";

import { useState, useEffect, useRef } from "react";
import {
  Bell,
  CheckCircle2,
  Facebook,
  Heart,
  Instagram,
  Linkedin,
  MessageCircle,
  MoreVertical,
  Repeat2,
  Settings,
  Twitter,
  Youtube,
  RefreshCw,
  Loader2,
  Send,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const platformMap = {
  instagram: { icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10", border: "border-pink-500/20" },
  twitter: { icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/20" },
  youtube: { icon: Youtube, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
  linkedin: { icon: Linkedin, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  facebook: { icon: Facebook, color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20" },
  telegram: { icon: Send, color: "text-sky-300", bg: "bg-sky-400/10", border: "border-sky-400/20" },
};

type Platform = keyof typeof platformMap;

interface Notification {
  id: string;
  source: string;
  avatar: string;
  platform: Platform;
  type: "comment" | "mention" | "reaction" | "repost";
  content: string;
  postTitle?: string;
  time: string;
  unread: boolean;
}

// Initial notifications removed in favor of real data
const DEMO_SYNC_STORAGE_KEY = "creatorforge-demo-social-synced";

export default function NotificationsPage() {
  const [filter, setFilter] = useState<Platform | "all">("all");
  const [notificationsData, setNotificationsData] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const autoSyncAttemptedRef = useRef(false);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    void fetchNotifications({ autoSyncIfEmpty: true });

    // Auto-poll every 30 seconds for real-time feel
    pollIntervalRef.current = setInterval(() => {
      void silentRefresh();
    }, 30000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  /** Silent background refresh — no loading spinner, no error banners */
  async function silentRefresh() {
    try {
      const response = await fetch("/api/social/notifications");
      const data = await response.json();
      if (!response.ok || !data.success) return;

      const notifications = Array.isArray(data.notifications) ? data.notifications : [];
      const mapped = notifications.map((n: any) => ({
        id: n.id,
        source: n.source_user_handle,
        avatar: n.source_user_avatar || n.source_user_handle.substring(0, 2).replace(/[@_]/g, "").toUpperCase(),
        platform: n.platform as Platform,
        type: n.type as "comment" | "mention" | "reaction" | "repost",
        content: n.content,
        postTitle: n.post_title,
        time: formatRelativeTime(n.created_at),
        unread: !n.is_read,
      }));
      setNotificationsData(mapped);
    } catch {
      // silent — don't disturb the user
    }
  }

  function canAutoSyncDemoActivity() {
    if (typeof window === "undefined" || autoSyncAttemptedRef.current) {
      return false;
    }

    return window.sessionStorage.getItem(DEMO_SYNC_STORAGE_KEY) !== "1";
  }

  function markDemoActivitySynced() {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(DEMO_SYNC_STORAGE_KEY, "1");
    }
  }

  async function autoSyncDemoActivity() {
    autoSyncAttemptedRef.current = true;
    setIsSyncing(true);
    setError(null);

    try {
      const response = await fetch("/api/social/simulate", { method: "POST" });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "Failed to sync notifications.");
      }

      markDemoActivitySynced();
      setSyncMessage(data.message);
      setTimeout(() => setSyncMessage(null), 5000);
      await fetchNotifications({ autoSyncIfEmpty: false });
    } catch (err) {
      console.error("Auto sync failed:", err);
      setError(err instanceof Error ? err.message : "Failed to sync notifications.");
    } finally {
      setIsSyncing(false);
    }
  }

  async function fetchNotifications({ autoSyncIfEmpty = false }: { autoSyncIfEmpty?: boolean } = {}) {
    setLoading(true);
    try {
      const response = await fetch("/api/social/notifications");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load notifications.");
      }

      const notifications = Array.isArray(data.notifications) ? data.notifications : [];
      const mapped = notifications.map((n: any) => ({
        id: n.id,
        source: n.source_user_handle,
        avatar: n.source_user_avatar || n.source_user_handle.substring(0, 2).replace(/[@_]/g, "").toUpperCase(),
        platform: n.platform as Platform,
        type: n.type as "comment" | "mention" | "reaction" | "repost",
        content: n.content,
        postTitle: n.post_title,
        time: formatRelativeTime(n.created_at),
        unread: !n.is_read,
      }));

      setNotificationsData(mapped);
      setError(null);

      if (autoSyncIfEmpty && notifications.length === 0 && canAutoSyncDemoActivity()) {
        await autoSyncDemoActivity();
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
      setError(err instanceof Error ? err.message : "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  function formatRelativeTime(dateStr: string) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMins / 60);

    if (diffInMins < 1) return "Just now";
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  async function handleSync() {
    setIsSyncing(true);
    setError(null);
    const messages: string[] = [];

    try {
      // Step 1: Attempt real LinkedIn Page notification sync
      try {
        const linkedinRes = await fetch("/api/social/linkedin/page-notifications/sync", { method: "POST" });
        const linkedinData = await linkedinRes.json();
        if (linkedinRes.ok && linkedinData.success) {
          messages.push(`LinkedIn: ${linkedinData.message}`);
          if (linkedinData.insertedNotifications > 0) {
            messages.push(`Pulled ${linkedinData.insertedNotifications} new LinkedIn notification(s).`);
          }
        }
      } catch {
        // LinkedIn sync is optional — fall through silently
      }

      // Step 2: Run demo simulation for other platforms
      try {
        const simRes = await fetch("/api/social/simulate", { method: "POST" });
        const simData = await simRes.json();
        if (simRes.ok && simData.success) {
          markDemoActivitySynced();
          messages.push(simData.message);
        }
      } catch {
        // Simulation is optional
      }

      setSyncMessage(messages.length > 0 ? messages.join(" · ") : "Sync complete.");
      await fetchNotifications();
      setTimeout(() => setSyncMessage(null), 6000);
    } catch (err) {
      console.error("Sync failed:", err);
      setError(err instanceof Error ? err.message : "Failed to sync notifications.");
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleMarkAllRead() {
    try {
      setNotificationsData(prev => prev.map(n => ({...n, unread: false})));
      await fetch("/api/social/notifications", { method: "PATCH" });
    } catch (err) {
      console.error("Failed to mark all read:", err);
    }
  }

  const filtered = filter === "all" ? notificationsData : notificationsData.filter((n) => n.platform === filter);

  function getTypeIcon(type: string) {
    switch (type) {
      case "comment": return <MessageCircle className="h-3.5 w-3.5" />;
      case "mention": return <Bell className="h-3.5 w-3.5" />;
      case "reaction": return <Heart className="h-3.5 w-3.5" />;
      case "repost": return <Repeat2 className="h-3.5 w-3.5" />;
      default: return <Bell className="h-3.5 w-3.5" />;
    }
  }

  function getTypeColor(type: string) {
    switch (type) {
      case "comment": return "text-emerald-400 bg-emerald-500/10";
      case "mention": return "text-violet-400 bg-violet-500/10";
      case "reaction": return "text-rose-400 bg-rose-500/10";
      case "repost": return "text-blue-400 bg-blue-500/10";
      default: return "text-slate-400 bg-slate-500/10";
    }
  }

  return (
    <div className="flex h-full flex-col p-4 sm:p-6 w-full border-t border-foreground/[0.05]">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-6 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Notifications</h2>
          <p className="text-[13px] text-slate-400">Activity across all your connected channels</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={handleSync}
            disabled={isSyncing}
            className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-2 text-[12px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4 text-violet-400", isSyncing && "animate-spin")} />
            {isSyncing ? "Syncing..." : "Sync Now"}
          </button>
          <button 
            onClick={handleMarkAllRead}
            disabled={notificationsData.filter(n => n.unread).length === 0}
            className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-2 text-[12px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-colors disabled:opacity-30"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Mark all read
          </button>
          <button className="rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] p-2 text-slate-400 hover:bg-foreground/[0.05] hover:text-white transition-colors">
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 animate-in slide-in-from-top-2">
          <AlertCircle className="h-5 w-5 text-rose-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h4 className="text-[13px] font-semibold text-rose-300">Sync Issue</h4>
            <p className="text-[12px] text-rose-400/80 mt-1 leading-relaxed">
              {error}
            </p>
          </div>
          <button 
            onClick={() => setError(null)}
            className="text-[11px] font-medium text-rose-400/50 hover:text-rose-400 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sync Success Message */}
      {syncMessage && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 animate-in slide-in-from-top-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h4 className="text-[13px] font-semibold text-emerald-300">Sync Complete</h4>
            <p className="text-[12px] text-emerald-400/80 mt-1 leading-relaxed">
              {syncMessage}
            </p>
          </div>
          <button 
            onClick={() => setSyncMessage(null)}
            className="text-[11px] font-medium text-emerald-400/50 hover:text-emerald-400 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors border",
            filter === "all"
              ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
              : "border-foreground/[0.06] bg-foreground/[0.02] text-slate-400 hover:bg-foreground/[0.06]"
          )}
        >
          All Activity
        </button>
        {(Object.keys(platformMap) as Platform[]).map((p) => {
          const active = filter === p;
          const pl = platformMap[p];
          return (
            <button
              key={p}
              onClick={() => setFilter(p)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors border",
                active
                  ? `${pl.bg} ${pl.border} ${pl.color}`
                  : "border-foreground/[0.06] bg-foreground/[0.02] text-slate-400 hover:bg-foreground/[0.06]"
              )}
            >
              <pl.icon className="h-3.5 w-3.5 shrink-0" />
              <span className="capitalize">{p}</span>
            </button>
          );
        })}
      </div>

      {/* Feed */}
      <div className="flex flex-col rounded-2xl border border-foreground/[0.08] bg-foreground/[0.01] relative min-h-[400px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/5 animate-in fade-in">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-2" />
            <p className="text-sm text-slate-500">Fetching activity feed...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center p-8">
            <Bell className="mb-3 h-8 w-8 text-slate-600" />
            <p className="text-[14px] font-medium text-slate-300">No notifications found</p>
            <p className="text-[12px] text-slate-500 max-w-[200px] mt-1">Connect your accounts or click Sync to pull in latest engagement.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {filtered.map((n) => {
              const p = platformMap[n.platform];
              return (
                <div
                  key={n.id}
                  className={cn(
                    "group relative flex items-start gap-4 p-5 transition-colors hover:bg-foreground/[0.02]",
                    n.unread && "bg-violet-500/[0.015]"
                  )}
                >
                  {n.unread && (
                    <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-violet-500" />
                  )}

                  {/* Avatar stack */}
                  <div className="relative mt-1 shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.06] text-[13px] font-semibold text-white">
                      {n.avatar}
                    </div>
                    <div className={cn("absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[hsl(222,24%,6%)]", p.bg)}>
                      <p.icon className={cn("h-2.5 w-2.5", p.color)} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cn("flex items-center justify-center rounded-md p-1", getTypeColor(n.type))}>
                          {getTypeIcon(n.type)}
                        </span>
                        <p className="text-[14px] font-medium text-white">{n.source}</p>
                        <span className="text-[13px] text-slate-500 capitalize">{n.type}</span>
                      </div>
                      <span className="text-[11px] text-slate-500">{n.time}</span>
                    </div>
                    
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
                      {n.content}
                    </p>
                    
                    {n.postTitle && (
                      <div className="mt-3 rounded-lg border border-foreground/[0.06] bg-foreground/[0.02] p-3 text-[12px] text-slate-400">
                        <span className="font-medium text-slate-300">On your post:</span> {n.postTitle}
                      </div>
                    )}

                    {/* Actions on hover */}
                    <div className="mt-3 hidden items-center gap-3 opacity-0 transition-opacity group-hover:flex group-hover:opacity-100">
                      <button className="text-[12px] font-medium text-slate-400 hover:text-white transition-colors">
                        Reply
                      </button>
                      <button className="text-[12px] font-medium text-slate-400 hover:text-white transition-colors">
                        Like
                      </button>
                    </div>
                  </div>

                  {/* Options */}
                  <button className="rounded-md p-1 text-slate-600 hover:bg-foreground/[0.05] hover:text-slate-300 transition-colors opacity-0 group-hover:opacity-100">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
