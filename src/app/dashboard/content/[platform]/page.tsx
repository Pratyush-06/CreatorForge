"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  BarChart3,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  ExternalLink,
  Eye,
  Heart,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  PenSquare,
  PlaySquare,
  Search,
  Type,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/* ─── Types & Config ─────────────────────────────────── */

type PostStatus = "published" | "draft" | "scheduled";

interface PostStats {
  views: number;
  likes: number;
  comments: number;
}

interface SocialPost {
  id: string;
  platform: string;
  type: "video" | "image" | "text";
  title: string;
  caption: string;
  thumbnail?: string;
  stats: PostStats;
  published_at: string;
  status: PostStatus;
  url?: string;
}

const PLATFORMS = {
  youtube: { label: "YouTube Studio", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
  linkedin: { label: "LinkedIn Posts", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  twitter: { label: "X / Twitter", color: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/20" },
  instagram: { label: "Instagram Grid", color: "text-pink-400", bg: "bg-pink-500/10", border: "border-pink-500/20" },
  facebook: { label: "Facebook Page", color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20" },
};

/* ─── Helpers ────────────────────────────────────────── */

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/* ─── Component ──────────────────────────────────────── */

export default function ContentManagerPage() {
  const params = useParams();
  const platform = (params.platform as string) || "youtube";
  const pConfig = PLATFORMS[platform as keyof typeof PLATFORMS] || PLATFORMS.youtube;

  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<PostStatus>("published");
  const [search, setSearch] = useState("");
  
  // Edit Modal State
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // ── Fetch Data ──
  useEffect(() => {
    async function loadContent() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/content/${platform}/posts`);
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error || "Failed to load content.");
        if (data.warning) showToast(data.warning);
        
        setPosts(data.posts || []);
      } catch (err: any) {
        setError(err.message || "Failed to load connected content.");
      } finally {
        setLoading(false);
      }
    }
    loadContent();
  }, [platform]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // ── Actions ──
  function handleEditClick(post: SocialPost) {
    setEditingPost(post);
    setEditCaption(post.caption || "");
  }

  async function handleSaveEdit() {
    if (!editingPost) return;
    setIsSaving(true);
    
    try {
      const res = await fetch(`/api/content/${platform}/posts/${editingPost.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: editCaption }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to save update.");
      
      // Optimitically update UI
      setPosts((prev) => 
        prev.map((p) => p.id === editingPost.id ? { ...p, caption: editCaption } : p)
      );
      
      showToast(`${pConfig.label} updated successfully!`);
      setEditingPost(null);
    } catch (err: any) {
      showToast(err.message || "Failed to save edit");
    } finally {
      setIsSaving(false);
    }
  }

  // ── UI Filters ──
  const filteredPosts = posts.filter((p) => {
    if (p.status !== activeTab) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !p.caption.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex h-full flex-col min-h-[calc(100vh-theme(spacing.16))]">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-md px-4 py-2.5 text-[13px] font-medium text-emerald-300 shadow-lg animate-in slide-in-from-top-2">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex flex-col gap-4 border-b border-foreground/[0.05] px-4 py-5 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="flex h-8 w-8 items-center justify-center rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] text-slate-400 hover:bg-foreground/[0.05] hover:text-white transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-semibold text-white">{pConfig.label}</h1>
              <span className={cn("rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider", pConfig.bg, pConfig.border, pConfig.color)}>
                Live sync
              </span>
            </div>
            <p className="mt-0.5 text-[13px] text-slate-400">Manage and edit your published content natively.</p>
          </div>
        </div>
        
        <Link href="/dashboard/composer">
          <Button variant="gradient" className="gap-2">
            <PenSquare className="h-4 w-4" />
            Create New Post
          </Button>
        </Link>
      </div>

      {/* ── Tabs & Search ── */}
      <div className="flex flex-col gap-4 border-b border-foreground/[0.05] px-4 py-3 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] p-1">
          {(["published", "draft", "scheduled"] as PostStatus[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "rounded-md px-4 py-1.5 text-[13px] font-medium capitalize transition-all",
                activeTab === tab 
                  ? "bg-[hsl(222,20%,12%)] shadow-sm text-white border border-foreground/[0.08]" 
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search captions or titles..."
            className="w-full rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] py-2 pl-10 pr-4 text-[13px] text-white placeholder:text-slate-500 outline-none focus:border-violet-500/30 transition-colors"
          />
        </div>
      </div>

      {/* ── Content Grid ── */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {loading ? (
          <div className="flex h-40 flex-col items-center justify-center gap-3">
            <Loader2 className={cn("h-6 w-6 animate-spin", pConfig.color)} />
            <p className="text-[13px] text-slate-400">Syncing live data from {pConfig.label.split(" ")[0]}...</p>
          </div>
        ) : error ? (
          <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5">
            <p className="text-[14px] font-medium text-red-400">{error}</p>
            <Link href="/dashboard/settings" className="text-[13px] text-slate-400 hover:text-white underline">
              Check your connected accounts
            </Link>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-foreground/[0.08] bg-foreground/[0.01]">
            <p className="text-[14px] font-medium text-slate-300">No {activeTab} posts found.</p>
            <p className="text-[13px] text-slate-500">When you post on {pConfig.label.split(" ")[0]}, it will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPosts.map((post) => (
              <div key={post.id} className="group relative flex flex-col overflow-hidden rounded-2xl border border-foreground/[0.08] bg-foreground/[0.02] transition-colors hover:border-foreground/[0.15]">
                {/* Thumbnail Area */}
                <div className="relative aspect-video w-full bg-[hsl(222,20%,8%)] border-b border-foreground/[0.08]">
                  {post.thumbnail ? (
                    <img src={post.thumbnail} alt={post.title} className="h-full w-full object-cover opacity-80" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Type className="h-8 w-8 text-slate-600" />
                    </div>
                  )}
                  
                  {/* Media Type Icon */}
                  <div className="absolute right-2 top-2 rounded-md bg-black/60 p-1.5 backdrop-blur-sm border border-white/10">
                    {post.type === "video" && <Video className="h-3.5 w-3.5 text-white" />}
                    {post.type === "image" && <ImageIcon className="h-3.5 w-3.5 text-white" />}
                    {post.type === "text" && <Type className="h-3.5 w-3.5 text-white" />}
                  </div>

                  {/* Edit Overlay on Hover */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                    <button onClick={() => handleEditClick(post)} className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-[13px] font-medium text-white hover:bg-white/20 transition-colors">
                      <PenSquare className="h-4 w-4" />
                      Edit Post
                    </button>
                  </div>
                </div>

                {/* Content Area */}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-2 text-[14px] font-medium leading-snug text-white" title={post.title}>
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-slate-400">
                    {post.caption}
                  </p>
                  
                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{formatDate(post.published_at)}</span>
                      {post.url && (
                        <a href={post.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white transition-colors">
                          View live <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    
                    {/* Stats metrics */}
                    <div className="mt-3 flex items-center justify-between border-t border-foreground/[0.05] pt-3">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-slate-400" title="Views">
                          <Eye className="h-3.5 w-3.5" />
                          <span className="text-[11px] font-medium">{formatNumber(post.stats.views)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400" title="Likes">
                          <Heart className="h-3.5 w-3.5" />
                          <span className="text-[11px] font-medium">{formatNumber(post.stats.likes)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400" title="Comments">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span className="text-[11px] font-medium">{formatNumber(post.stats.comments)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-foreground/[0.08] bg-[hsl(222,24%,6%)] shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-foreground/[0.05] px-4 py-4 sm:px-6 bg-[hsl(222,20%,8%)] shrink-0">
              <div>
                <h2 className="text-[16px] font-semibold text-white">Edit {pConfig.label.split(" ")[0]} Post</h2>
                <p className="mt-0.5 text-[12px] text-slate-400">{editingPost.title}</p>
              </div>
              <button onClick={() => setEditingPost(null)} className="rounded-lg p-2 text-slate-400 hover:bg-foreground/[0.06] hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0">
              
              {/* Left Column (Preview) */}
              <div className="w-full md:w-[280px] shrink-0 border-b md:border-b-0 md:border-r border-foreground/[0.05] bg-foreground/[0.01] p-4 flex flex-col gap-3">
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-foreground/[0.08] bg-black">
                  {editingPost.thumbnail ? (
                    <img src={editingPost.thumbnail} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Type className="h-8 w-8 text-slate-600" />
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-3 gap-2 border-t border-foreground/[0.05] pt-3">
                  <div className="flex flex-col items-center justify-center rounded-lg bg-foreground/[0.02] py-2">
                    <Eye className="mb-1 h-3.5 w-3.5 text-slate-500" />
                    <span className="text-[11px] font-medium text-white">{formatNumber(editingPost.stats.views)}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-lg bg-foreground/[0.02] py-2">
                    <Heart className="mb-1 h-3.5 w-3.5 text-slate-500" />
                    <span className="text-[11px] font-medium text-white">{formatNumber(editingPost.stats.likes)}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-lg bg-foreground/[0.02] py-2">
                    <MessageCircle className="mb-1 h-3.5 w-3.5 text-slate-500" />
                    <span className="text-[11px] font-medium text-white">{formatNumber(editingPost.stats.comments)}</span>
                  </div>
                </div>

                <div className="mt-auto">
                   <a href={editingPost.url} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-xl border border-foreground/[0.08] bg-foreground/[0.03] py-2.5 text-[12px] font-medium text-slate-300 hover:bg-foreground/[0.06] hover:text-white transition-colors">
                    <ExternalLink className="h-3.5 w-3.5" />
                    View on {pConfig.label.split(" ")[0]}
                  </a>
                </div>
              </div>

              {/* Right Column (Editor) */}
              <div className="flex flex-1 flex-col p-4 sm:p-6 overflow-y-auto">
                <label className="mb-2 block text-[13px] font-medium text-slate-300">
                  Post Caption / Description
                </label>
                <textarea
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="w-full flex-1 min-h-[200px] resize-none rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] p-4 text-[13px] leading-relaxed text-slate-200 placeholder:text-slate-600 outline-none focus:border-violet-500/30 focus:bg-[hsl(222,20%,10%)] transition-colors"
                  placeholder="Drive engagement with an irresistible caption..."
                />
                
                {/* Advanced Info */}
                <div className="mt-4 flex items-center justify-between rounded-xl border border-foreground/[0.05] bg-foreground/[0.015] px-4 py-3">
                  <div className="flex items-center gap-2 text-[12px] text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    Last updated: {formatDate(editingPost.published_at)}
                  </div>
                  <span className={cn("rounded-md border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider", pConfig.bg, pConfig.border, pConfig.color)}>
                    Live Update
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-foreground/[0.05] px-4 py-4 sm:px-6 bg-[hsl(222,20%,8%)] shrink-0">
              <Button variant="outline" onClick={() => setEditingPost(null)} disabled={isSaving}>
                Cancel
              </Button>
              <Button variant="gradient" onClick={handleSaveEdit} disabled={isSaving || editCaption === editingPost.caption}>
                {isSaving ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Updating via API...</>
                ) : (
                  <>Save Changes</>
                )}
              </Button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
