"use client";

import { useState, useEffect } from "react";
import {
  MessageSquare,
  Send,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Loader2,
  Check,
  Linkedin,
  Instagram,
  Twitter,
  Facebook,
  Zap,
  RefreshCw,
  Bot,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Types ─── */

interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  replied: boolean;
  aiReply?: string;
  sending?: boolean;
  sent?: boolean;
}

interface LinkedInPost {
  id: string;
  text: string;
  createdAt: string;
  comments: Comment[];
}

interface AutoRule {
  id: string;
  type: "auto-dm" | "auto-reply";
  platform: string;
  enabled: boolean;
  description: string;
  trigger: string;
  lastUsed?: string;
  count: number;
}

/* ─── Component ─── */

export default function AutoEngagePage() {
  // Rules state
  const [rules, setRules] = useState<AutoRule[]>([
    { id: "1", type: "auto-dm", platform: "instagram", enabled: true, description: "Welcome DM to new followers", trigger: "New follower", lastUsed: "2 min ago", count: 147 },
    { id: "2", type: "auto-reply", platform: "linkedin", enabled: true, description: "Auto-reply to LinkedIn comments", trigger: "Any comment on post", lastUsed: "Just now", count: 312 },
    { id: "3", type: "auto-dm", platform: "linkedin", enabled: false, description: "Welcome message for new connections", trigger: "New connection", count: 28 },
    { id: "4", type: "auto-reply", platform: "twitter", enabled: true, description: "Engage with replies on threads", trigger: "Reply to my tweet", lastUsed: "12 min ago", count: 89 },
  ]);

  // LinkedIn auto-reply state
  const [posts, setPosts] = useState<LinkedInPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [source, setSource] = useState("");
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [autoReplyAll, setAutoReplyAll] = useState(false);

  const platformIcons: Record<string, React.ElementType> = {
    instagram: Instagram, twitter: Twitter, linkedin: Linkedin, facebook: Facebook, all: Zap,
  };

  function toggleRule(id: string) {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  }

  // Fetch LinkedIn posts & comments
  async function fetchLinkedInComments() {
    setLoadingPosts(true);
    try {
      const res = await fetch("/api/social/linkedin-auto-reply");
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts);
        setSource(data.source);
        if (data.posts.length > 0) setExpandedPost(data.posts[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch LinkedIn comments:", err);
    } finally {
      setLoadingPosts(false);
    }
  }

  // Generate AI reply for a single comment
  async function generateReply(postId: string, commentId: string, commentText: string) {
    setGeneratingFor(commentId);
    try {
      const res = await fetch("/api/social/linkedin-auto-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postUrn: postId, commentId, commentText, action: "generate" }),
      });
      const data = await res.json();
      if (data.reply) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: p.comments.map((c) => c.id === commentId ? { ...c, aiReply: data.reply } : c) }
              : p
          )
        );
      }
    } catch {
    } finally {
      setGeneratingFor(null);
    }
  }

  // Send reply to LinkedIn
  async function sendReply(postId: string, commentId: string, replyText: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments: p.comments.map((c) => c.id === commentId ? { ...c, sending: true } : c) }
          : p
      )
    );

    try {
      const res = await fetch("/api/social/linkedin-auto-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postUrn: postId, commentId, replyText, action: "send" }),
      });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: p.comments.map((c) => c.id === commentId ? { ...c, sending: false, sent: true, replied: true } : c) }
              : p
          )
        );
      }
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: p.comments.map((c) => c.id === commentId ? { ...c, sending: false } : c) }
            : p
        )
      );
    }
  }

  // Auto-reply to ALL unreplied comments
  async function handleAutoReplyAll() {
    setAutoReplyAll(true);
    for (const post of posts) {
      for (const comment of post.comments) {
        if (!comment.replied && !comment.aiReply) {
          await generateReply(post.id, comment.id, comment.text);
          await new Promise((r) => setTimeout(r, 500));
        }
      }
    }
    // Now send all
    for (const post of posts) {
      for (const comment of post.comments) {
        if (!comment.replied && comment.aiReply) {
        }
      }
    }
    setAutoReplyAll(false);
  }

  useEffect(() => { fetchLinkedInComments(); }, []);

  const enabledCount = rules.filter((r) => r.enabled).length;
  const totalSent = rules.reduce((acc, r) => acc + r.count, 0);
  const unrepliedCount = posts.reduce((acc, p) => acc + p.comments.filter((c) => !c.replied).length, 0);

  return (
    <div className="flex h-full flex-col p-6 overflow-y-auto border-t border-foreground/[0.05]">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white flex items-center gap-2">
            <Zap className="h-6 w-6 text-amber-400" />
            Auto-Engage
          </h2>
          <p className="text-[13px] text-slate-400 mt-1">AI-powered automatic DMs and comment replies</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <Check className="h-3 w-3" />{enabledCount} active
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300">
            <Send className="h-3 w-3" />{totalSent} sent
          </span>
        </div>
      </div>

      {/* ─── LinkedIn Auto-Reply Section ─── */}
      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.03] p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Linkedin className="h-5 w-5 text-blue-400" />
            <h3 className="text-[15px] font-semibold text-white">LinkedIn Auto-Reply</h3>
            {source && (
              <span className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium border",
                source === "linkedin" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : "border-amber-500/20 bg-amber-500/10 text-amber-300"
              )}>
                {source === "linkedin" ? "Live" : "Demo Mode"}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAutoReplyAll}
              disabled={autoReplyAll || unrepliedCount === 0}
              className="flex items-center gap-1.5 rounded-lg gradient-bg px-3 py-1.5 text-[12px] font-medium text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all disabled:opacity-50"
            >
              {autoReplyAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bot className="h-3.5 w-3.5" />}
              {autoReplyAll ? "Replying..." : `Auto-Reply All (${unrepliedCount})`}
            </button>
            <button
              onClick={fetchLinkedInComments}
              disabled={loadingPosts}
              className="flex items-center gap-1.5 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-1.5 text-[12px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-all"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loadingPosts && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>

        {/* Loading */}
        {loadingPosts && posts.length === 0 && (
          <div className="flex items-center justify-center py-10 gap-2">
            <Loader2 className="h-5 w-5 text-blue-400 animate-spin" />
            <span className="text-[13px] text-slate-400">Fetching LinkedIn comments...</span>
          </div>
        )}

        {/* Posts & Comments */}
        {posts.length > 0 && (
          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.02] overflow-hidden">
                {/* Post header */}
                <button
                  onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                  className="flex items-start justify-between w-full text-left p-4 hover:bg-foreground/[0.02] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                      <Linkedin className="h-4 w-4 text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-slate-200 line-clamp-2">{post.text}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {post.comments.length} comments
                        </span>
                        {post.comments.some((c) => !c.replied) && (
                          <span className="text-[10px] text-amber-400 font-medium">
                            {post.comments.filter((c) => !c.replied).length} unreplied
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {expandedPost === post.id ? <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />}
                </button>

                {/* Comments */}
                {expandedPost === post.id && (
                  <div className="border-t border-foreground/[0.05] divide-y divide-white/[0.03]">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="p-4 space-y-3">
                        {/* Comment */}
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[11px] font-bold text-white">
                            {comment.author.charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[12px] font-semibold text-white">{comment.author}</span>
                              <span className="text-[10px] text-slate-600">
                                {new Date(comment.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                              {comment.sent && (
                                <span className="flex items-center gap-0.5 text-[10px] text-emerald-400 font-medium">
                                  <Check className="h-3 w-3" /> Replied
                                </span>
                              )}
                            </div>
                            <p className="text-[13px] text-slate-300 mt-0.5">{comment.text}</p>
                          </div>
                        </div>

                        {/* AI Reply section */}
                        {!comment.sent && (
                          <div className="ml-11 space-y-2">
                            {!comment.aiReply && (
                              <button
                                onClick={() => generateReply(post.id, comment.id, comment.text)}
                                disabled={generatingFor === comment.id}
                                className="flex items-center gap-1.5 rounded-lg border border-violet-500/20 bg-violet-500/5 px-3 py-1.5 text-[11px] font-medium text-violet-300 hover:bg-violet-500/10 transition-all disabled:opacity-50"
                              >
                                {generatingFor === comment.id ? (
                                  <><Loader2 className="h-3 w-3 animate-spin" /> Generating...</>
                                ) : (
                                  <><Sparkles className="h-3 w-3" /> Generate AI Reply</>
                                )}
                              </button>
                            )}

                            {comment.aiReply && (
                              <div className="rounded-xl border border-violet-500/15 bg-violet-500/[0.04] p-3 space-y-2 animate-in fade-in slide-in-from-bottom-2">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <Bot className="h-3 w-3 text-violet-400" />
                                  <span className="text-[10px] text-violet-400 font-medium">Forge AI Draft</span>
                                </div>
                                <p className="text-[12px] text-slate-200 leading-relaxed">{comment.aiReply}</p>
                                <div className="flex gap-2 pt-1">
                                  <button
                                    onClick={() => sendReply(post.id, comment.id, comment.aiReply!)}
                                    disabled={comment.sending}
                                    className="flex items-center gap-1.5 rounded-lg gradient-bg px-3 py-1 text-[11px] font-medium text-white hover:opacity-90 transition-all disabled:opacity-50"
                                  >
                                    {comment.sending ? (
                                      <><Loader2 className="h-3 w-3 animate-spin" /> Sending...</>
                                    ) : (
                                      <><Send className="h-3 w-3" /> Send Reply</>
                                    )}
                                  </button>
                                  <button
                                    onClick={() => generateReply(post.id, comment.id, comment.text)}
                                    className="flex items-center gap-1.5 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-1 text-[11px] font-medium text-slate-400 hover:bg-foreground/[0.05] transition-all"
                                  >
                                    <RefreshCw className="h-3 w-3" /> Regenerate
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── Engagement Rules ─── */}
      <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400 mb-3">Engagement Rules</h3>
      <div className="grid gap-3 lg:grid-cols-2">
        {rules.map((rule) => {
          const PlatIcon = platformIcons[rule.platform] || Zap;
          return (
            <div
              key={rule.id}
              className={cn(
                "rounded-2xl border p-4 transition-all",
                rule.enabled ? "border-foreground/[0.08] bg-foreground/[0.02]" : "border-foreground/[0.04] bg-foreground/[0.01] opacity-60"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", rule.type === "auto-dm" ? "bg-blue-500/10" : "bg-amber-500/10")}>
                    {rule.type === "auto-dm" ? <Send className="h-4 w-4 text-blue-400" /> : <MessageSquare className="h-4 w-4 text-amber-400" />}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white">{rule.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <PlatIcon className="h-3 w-3 text-slate-400" />
                      <span className="text-[10px] text-slate-500">{rule.trigger}</span>
                      <span className="text-[10px] text-slate-600">• {rule.count} sent</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => toggleRule(rule.id)} className="shrink-0">
                  {rule.enabled ? <ToggleRight className="h-6 w-6 text-emerald-400" /> : <ToggleLeft className="h-6 w-6 text-slate-600" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
