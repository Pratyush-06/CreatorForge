"use client";

import { useState, useRef } from "react";
import {
  Copy,
  Download,
  FileText,
  Film,
  FolderOpen,
  Grid3X3,
  Image as ImageIcon,
  LayoutList,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Tag,
  Upload,
  Video,
  X,
  Check,
  Loader2,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/* ─── Types ──────────────────────────────────────────── */

type AssetType = "all" | "image" | "video" | "template" | "caption" | "resource";

interface Asset {
  id: string;
  name: string;
  type: "image" | "video" | "template" | "caption" | "resource";
  size: string;
  date: string;
  thumbnail?: string;
  platformTags?: string[];
  preview?: string;
  dimensions?: string;
  category?: string;
}

/* ─── Real Images via Picsum / Lorem Picsum ── */

const STOCK_IMAGES = [
  "https://picsum.photos/seed/creatorforge1/600/400",
  "https://picsum.photos/seed/creatorforge2/600/400",
  "https://picsum.photos/seed/creatorforge3/600/400",
  "https://picsum.photos/seed/productlaunch/600/400",
  "https://picsum.photos/seed/socialpost/600/400",
  "https://picsum.photos/seed/teamwork01/600/400",
  "https://picsum.photos/seed/creative01/600/400",
  "https://picsum.photos/seed/branding01/600/400",
  "https://picsum.photos/seed/workspace01/600/400",
  "https://picsum.photos/seed/vlog01/600/400",
];

/* ─── Pre-made Resources ──────────────────── */

const preResources: Asset[] = [
  {
    id: "r1",
    name: "Gradient Background Pack",
    type: "resource",
    size: "12 items",
    date: "Built-in",
    category: "Backgrounds",
    thumbnail: "https://picsum.photos/seed/gradient-pack/600/400",
  },
  {
    id: "r2",
    name: "Social Media Icons Set",
    type: "resource",
    size: "24 icons",
    date: "Built-in",
    category: "Icons",
    thumbnail: "https://picsum.photos/seed/icon-set/600/400",
  },
  {
    id: "r3",
    name: "YouTube Thumbnail Templates",
    type: "resource",
    size: "6 templates",
    date: "Built-in",
    category: "Templates",
    thumbnail: "https://picsum.photos/seed/yt-thumbs/600/400",
  },
  {
    id: "r4",
    name: "Instagram Story Frames",
    type: "resource",
    size: "8 frames",
    date: "Built-in",
    category: "Frames",
    thumbnail: "https://picsum.photos/seed/ig-story/600/400",
  },
  {
    id: "r5",
    name: "Flat Illustrations Pack",
    type: "resource",
    size: "15 items",
    date: "Built-in",
    category: "Illustrations",
    thumbnail: "https://picsum.photos/seed/flat-illust/600/400",
  },
  {
    id: "r6",
    name: "Mockup Device Frames",
    type: "resource",
    size: "10 items",
    date: "Built-in",
    category: "Mockups",
    thumbnail: "https://picsum.photos/seed/mockups/600/400",
  },
];

/* ─── Mock Data (with real images) ──────────────────── */

const mockAssets: Asset[] = [
  {
    id: "1",
    name: "product-launch-banner.png",
    type: "image",
    size: "2.4 MB",
    date: "Mar 12, 2026",
    dimensions: "1920 × 1080",
    thumbnail: STOCK_IMAGES[0],
  },
  {
    id: "2",
    name: "instagram-story-template.png",
    type: "image",
    size: "1.8 MB",
    date: "Mar 11, 2026",
    dimensions: "1080 × 1920",
    thumbnail: STOCK_IMAGES[1],
  },
  {
    id: "3",
    name: "brand-intro-reel.mp4",
    type: "video",
    size: "18.6 MB",
    date: "Mar 10, 2026",
    dimensions: "1080 × 1920",
    thumbnail: STOCK_IMAGES[2],
  },
  {
    id: "4",
    name: "behind-the-scenes.mp4",
    type: "video",
    size: "24.1 MB",
    date: "Mar 9, 2026",
    dimensions: "1920 × 1080",
    thumbnail: STOCK_IMAGES[3],
  },
  {
    id: "5",
    name: "Weekly Content Calendar",
    type: "template",
    size: "—",
    date: "Mar 8, 2026",
    platformTags: ["Instagram", "X", "LinkedIn"],
    preview:
      "Monday: Educational carousel\nTuesday: Behind-the-scenes reel\nWednesday: Thought-leadership post\nThursday: Engagement poll\nFriday: Personal story",
  },
  {
    id: "6",
    name: "Product Launch Playbook",
    type: "template",
    size: "—",
    date: "Mar 7, 2026",
    platformTags: ["All Platforms"],
    preview:
      "Phase 1: Teaser content (3 days before)\nPhase 2: Launch day blitz (all platforms)\nPhase 3: Social proof & UGC (week after)\nPhase 4: Retarget & recap",
  },
  {
    id: "7",
    name: "Motivational CTA Caption",
    type: "caption",
    size: "—",
    date: "Mar 6, 2026",
    platformTags: ["Instagram", "LinkedIn"],
    preview:
      "Stop waiting for the perfect moment — start building in the messy middle. 🚀\n\nYour audience doesn't need perfection. They need consistency.\n\n#BuildInPublic #CreatorEconomy",
  },
  {
    id: "8",
    name: "Thread Hook Collection",
    type: "caption",
    size: "—",
    date: "Mar 5, 2026",
    platformTags: ["X"],
    preview:
      '1. "Nobody tells you this about personal branding..."\n2. "I was mass unfollowed after posting THIS."\n3. "Stop building a brand. Build THIS instead."\n4. "3 seconds to decide: scroll or follow?"',
  },
  {
    id: "9",
    name: "team-workspace-mockup.png",
    type: "image",
    size: "3.1 MB",
    date: "Mar 4, 2026",
    dimensions: "2560 × 1440",
    thumbnail: STOCK_IMAGES[4],
  },
  {
    id: "10",
    name: "youtube-thumbnail-template.png",
    type: "image",
    size: "1.2 MB",
    date: "Mar 3, 2026",
    dimensions: "1280 × 720",
    thumbnail: STOCK_IMAGES[5],
  },
];

const filterTabs: { label: string; value: AssetType; icon: React.ElementType }[] = [
  { label: "All", value: "all", icon: FolderOpen },
  { label: "Images", value: "image", icon: ImageIcon },
  { label: "Videos", value: "video", icon: Video },
  { label: "Templates", value: "template", icon: FileText },
  { label: "Captions", value: "caption", icon: Tag },
  { label: "Resources", value: "resource", icon: Layers },
];

/* ─── Helpers ────────────────────────────────────────── */

function typeIcon(type: Asset["type"]) {
  switch (type) {
    case "image": return <ImageIcon className="h-3.5 w-3.5" />;
    case "video": return <Film className="h-3.5 w-3.5" />;
    case "template": return <FileText className="h-3.5 w-3.5" />;
    case "caption": return <Tag className="h-3.5 w-3.5" />;
    case "resource": return <Layers className="h-3.5 w-3.5" />;
  }
}

function typeBadgeColor(type: Asset["type"]) {
  switch (type) {
    case "image": return "border-pink-500/20 bg-pink-500/10 text-pink-400";
    case "video": return "border-blue-500/20 bg-blue-500/10 text-blue-400";
    case "template": return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    case "caption": return "border-amber-500/20 bg-amber-500/10 text-amber-400";
    case "resource": return "border-violet-500/20 bg-violet-500/10 text-violet-400";
  }
}

/* ─── Component ──────────────────────────────────────── */

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<AssetType>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [usedId, setUsedId] = useState<string | null>(null);

  // Upload state
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadPreviews, setUploadPreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [assets, setAssets] = useState<Asset[]>(mockAssets);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allAssets = activeFilter === "resource" ? preResources : [
    ...assets,
    ...(activeFilter === "all" ? preResources : []),
  ];

  const filtered = allAssets.filter((a) => {
    const matchesFilter = activeFilter === "all" || activeFilter === "resource" || a.type === activeFilter;
    const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function handleCopy(asset: Asset) {
    if (asset.preview) {
      navigator.clipboard.writeText(asset.preview);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }

  function handleDownload(asset: Asset) {
    if (asset.thumbnail) {
      const link = document.createElement("a");
      link.href = asset.thumbnail;
      link.download = asset.name || "download";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  function handleUse(asset: Asset) {
    const content = asset.preview || asset.thumbnail || asset.name;
    if (content) {
      navigator.clipboard.writeText(content);
      setUsedId(asset.id);
      setTimeout(() => setUsedId(null), 2000);
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadFiles(files);
    setUploadSuccess(false);

    const previews: string[] = [];
    files.forEach((file) => {
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        previews.push(URL.createObjectURL(file));
      } else {
        previews.push("");
      }
    });
    setUploadPreviews(previews);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    setUploadFiles(files);
    setUploadSuccess(false);

    const previews: string[] = [];
    files.forEach((file) => {
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        previews.push(URL.createObjectURL(file));
      } else {
        previews.push("");
      }
    });
    setUploadPreviews(previews);
  }

  function handleUpload() {
    if (uploadFiles.length === 0) return;
    setIsUploading(true);

    // Simulate upload (in a real app, this would upload to Supabase Storage)
    setTimeout(() => {
      const newAssets = uploadFiles.map((file, i) => ({
        id: `upload-${Date.now()}-${i}`,
        name: file.name,
        type: (file.type.startsWith("video/") ? "video" : "image") as Asset["type"],
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        thumbnail: uploadPreviews[i] || undefined,
        dimensions: "Auto-detected",
      }));
      setAssets((prev) => [...newAssets, ...prev]);
      setIsUploading(false);
      setUploadSuccess(true);
      setUploadFiles([]);
      setTimeout(() => {
        setShowUploadModal(false);
        setUploadSuccess(false);
        setUploadPreviews([]);
      }, 1200);
    }, 1500);
  }

  return (
    <div className="flex h-full flex-col">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 border-b border-foreground/[0.05] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-white">Content Library</h1>
          <p className="mt-0.5 text-[13px] text-slate-400">
            Manage media, templates, captions & pre-made resources for your posts
          </p>
        </div>
        <Button variant="gradient" className="gap-2" onClick={() => { setShowUploadModal(true); setUploadFiles([]); setUploadPreviews([]); setUploadSuccess(false); }}>
          <Upload className="h-4 w-4" />
          Upload Asset
        </Button>
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-col gap-3 border-b border-foreground/[0.05] px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
                activeFilter === tab.value
                  ? "bg-foreground/[0.08] text-white"
                  : "text-slate-400 hover:bg-foreground/[0.04] hover:text-slate-200"
              )}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assets..."
              className="h-8 w-48 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] pl-8 pr-3 text-[12px] text-slate-200 placeholder:text-slate-600 outline-none focus:border-foreground/20 transition-colors"
            />
          </div>
          <div className="flex items-center rounded-lg border border-foreground/[0.08] overflow-hidden">
            <button onClick={() => setViewMode("grid")} className={cn("flex h-8 w-8 items-center justify-center transition-colors", viewMode === "grid" ? "bg-foreground/[0.08] text-white" : "text-slate-500 hover:text-slate-300")}>
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setViewMode("list")} className={cn("flex h-8 w-8 items-center justify-center transition-colors", viewMode === "list" ? "bg-foreground/[0.08] text-white" : "text-slate-500 hover:text-slate-300")}>
              <LayoutList className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Asset Grid ── */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Resources Section Header */}
        {(activeFilter === "all" || activeFilter === "resource") && (
          <div className="mb-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-violet-400 flex items-center gap-1.5 mb-3">
              <Layers className="h-3.5 w-3.5" />
              Pre-made Resources
              <span className="text-[10px] text-slate-500 font-normal normal-case ml-1">— Ready to use in your posts</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 mb-8">
              {preResources.map((res) => (
                <div key={res.id} className="group rounded-xl border border-foreground/[0.06] bg-foreground/[0.02] overflow-hidden hover:border-violet-500/30 hover:bg-violet-500/[0.03] transition-all cursor-pointer">
                  <div className="relative h-20 w-full overflow-hidden">
                    <img src={res.thumbnail} alt={res.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className="absolute bottom-1.5 left-2 text-[9px] font-medium text-foreground/80 bg-violet-500/30 rounded px-1.5 py-0.5">{res.category}</span>
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] font-medium text-white truncate">{res.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{res.size}</p>
                  </div>
                </div>
              ))}
            </div>

            {activeFilter === "all" && (
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                <FolderOpen className="h-3.5 w-3.5" />
                Your Assets
              </h3>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground/[0.04]">
              <FolderOpen className="h-7 w-7 text-slate-500" />
            </div>
            <p className="mt-4 text-[14px] font-medium text-slate-300">No assets found</p>
            <p className="mt-1 text-[12px] text-slate-500">Try a different search or filter</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(activeFilter === "resource" ? [] : assets).filter(a => {
              const matchF = activeFilter === "all" || a.type === activeFilter;
              const matchS = a.name.toLowerCase().includes(search.toLowerCase());
              return matchF && matchS;
            }).map((asset) => (
              <div key={asset.id} className="group rounded-2xl border border-foreground/[0.06] bg-foreground/[0.02] overflow-hidden transition-all hover:border-foreground/[0.12] hover:bg-foreground/[0.035]">
                {/* Thumbnail: real image */}
                {(asset.type === "image" || asset.type === "video") && (
                  <div className="relative h-36 w-full overflow-hidden bg-[#0a0a18]">
                    {asset.thumbnail?.startsWith("http") || asset.thumbnail?.startsWith("blob:") ? (
                      <img src={asset.thumbnail} alt={asset.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" loading="lazy" />
                    ) : (
                      <div className="h-full w-full" style={{ background: asset.thumbnail || "#1a1a2e" }} />
                    )}
                    {asset.type === "video" && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm">
                          <Film className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3">
                      <span className={cn("flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium", typeBadgeColor(asset.type))}>
                        {typeIcon(asset.type)}
                        {asset.type}
                      </span>
                      <div className="flex gap-1">
                        <button onClick={() => handleDownload(asset)} className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground/10 text-white hover:bg-foreground/20 transition-colors backdrop-blur-sm">
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Text preview */}
                {(asset.type === "template" || asset.type === "caption") && (
                  <div className="relative h-36 w-full border-b border-foreground/[0.05] bg-[hsl(222,24%,7%)] p-4 overflow-hidden">
                    <p className="text-[11px] leading-relaxed text-slate-400 whitespace-pre-wrap line-clamp-6">{asset.preview}</p>
                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[hsl(222,24%,7%)] to-transparent" />
                  </div>
                )}

                {/* Info */}
                <div className="p-3">
                  <p className="truncate text-[13px] font-medium text-white">{asset.name}</p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn("flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium", typeBadgeColor(asset.type))}>
                        {typeIcon(asset.type)}
                        {asset.type}
                      </span>
                      {asset.dimensions && <span className="text-[10px] text-slate-600">{asset.dimensions}</span>}
                    </div>
                    <span className="text-[10px] text-slate-600">{asset.size}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-slate-600">{asset.date}</span>
                    <div className="flex gap-1">
                      {(asset.type === "caption" || asset.type === "template") && (
                        <button onClick={() => handleCopy(asset)} className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-slate-500 hover:text-white hover:bg-foreground/[0.05] transition-colors">
                          <Copy className="h-3 w-3" />
                          {copiedId === asset.id ? "Copied!" : "Copy"}
                        </button>
                      )}
                      <button onClick={() => handleUse(asset)} className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 transition-colors">
                        {usedId === asset.id ? <Check className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                        {usedId === asset.id ? "Copied!" : "Use"}
                      </button>
                    </div>
                  </div>
                  {asset.platformTags && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {asset.platformTags.map((tag) => (
                        <span key={tag} className="rounded-full border border-foreground/[0.06] bg-foreground/[0.03] px-2 py-0.5 text-[9px] text-slate-500">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── List View ── */
          <div className="space-y-1">
            <div className="grid grid-cols-12 gap-3 px-4 py-2 text-[10px] font-medium uppercase tracking-widest text-slate-600">
              <div className="col-span-5">Name</div>
              <div className="col-span-2">Type</div>
              <div className="col-span-2">Size</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-1"></div>
            </div>
            {(activeFilter === "resource" ? preResources : assets).filter(a => {
              const matchF = activeFilter === "all" || activeFilter === "resource" || a.type === activeFilter;
              const matchS = a.name.toLowerCase().includes(search.toLowerCase());
              return matchF && matchS;
            }).map((asset) => (
              <div key={asset.id} className="group grid grid-cols-12 items-center gap-3 rounded-xl border border-transparent px-4 py-3 transition-all hover:border-foreground/[0.06] hover:bg-foreground/[0.02]">
                <div className="col-span-5 flex items-center gap-3 min-w-0">
                  {(asset.type === "image" || asset.type === "video" || asset.type === "resource") ? (
                    asset.thumbnail?.startsWith("http") || asset.thumbnail?.startsWith("blob:") ? (
                      <img src={asset.thumbnail} alt={asset.name} className="h-9 w-9 shrink-0 rounded-lg object-cover" loading="lazy" />
                    ) : (
                      <div className="h-9 w-9 shrink-0 rounded-lg" style={{ background: asset.thumbnail || "#1a1a2e" }} />
                    )
                  ) : (
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border", typeBadgeColor(asset.type))}>
                      {typeIcon(asset.type)}
                    </div>
                  )}
                  <p className="truncate text-[13px] font-medium text-white">{asset.name}</p>
                </div>
                <div className="col-span-2">
                  <span className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium", typeBadgeColor(asset.type))}>
                    {typeIcon(asset.type)}
                    {asset.type}
                  </span>
                </div>
                <div className="col-span-2 text-[12px] text-slate-400">{asset.size}</div>
                <div className="col-span-2 text-[12px] text-slate-500">{asset.date}</div>
                <div className="col-span-1 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-foreground/[0.06] transition-colors">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Upload Modal ── */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => { if (!isUploading) setShowUploadModal(false); }}>
          <div className="w-full max-w-lg rounded-2xl border border-foreground/[0.08] bg-[hsl(222,20%,8%)] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-white">Upload Asset</h3>
              <button onClick={() => setShowUploadModal(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-foreground/[0.06] transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFileSelect}
            />

            {/* Drop zone / Preview */}
            {uploadFiles.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-foreground/[0.1] bg-foreground/[0.01] py-14 hover:border-violet-500/30 hover:bg-violet-500/[0.02] transition-colors cursor-pointer"
              >
                <div className="flex gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground/[0.04]">
                    <ImageIcon className="h-6 w-6 text-slate-400" />
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground/[0.04]">
                    <Video className="h-6 w-6 text-slate-400" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-[14px] font-medium text-slate-200">
                    Drag & drop files here, or <span className="text-violet-400">browse</span>
                  </p>
                  <p className="mt-1 text-[12px] text-slate-500">JPG, PNG, MP4, GIF up to 50 MB</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3 max-h-48 overflow-y-auto">
                  {uploadFiles.map((file, i) => (
                    <div key={i} className="relative rounded-xl overflow-hidden border border-foreground/[0.08] bg-[#0a0a18]">
                      {uploadPreviews[i] ? (
                        file.type.startsWith("video/") ? (
                          <video src={uploadPreviews[i]} className="h-24 w-full object-cover" />
                        ) : (
                          <img src={uploadPreviews[i]} alt={file.name} className="h-24 w-full object-cover" />
                        )
                      ) : (
                        <div className="h-24 w-full flex items-center justify-center bg-foreground/[0.02]">
                          <FileText className="h-8 w-8 text-slate-600" />
                        </div>
                      )}
                      <div className="p-1.5">
                        <p className="text-[10px] text-slate-300 truncate">{file.name}</p>
                        <p className="text-[9px] text-slate-500">{(file.size / (1024 * 1024)).toFixed(1)} MB</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => fileInputRef.current?.click()} className="text-[12px] text-violet-400 hover:text-violet-300">
                  + Add more files
                </button>
              </div>
            )}

            <div className="mt-5 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setShowUploadModal(false); setUploadFiles([]); setUploadPreviews([]); }} disabled={isUploading}>
                Cancel
              </Button>
              <Button
                variant="gradient"
                className="flex-1 gap-2"
                onClick={handleUpload}
                disabled={uploadFiles.length === 0 || isUploading}
              >
                {isUploading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</>
                ) : uploadSuccess ? (
                  <><Check className="h-4 w-4" /> Done!</>
                ) : (
                  <><Upload className="h-4 w-4" /> Upload {uploadFiles.length > 0 ? `(${uploadFiles.length})` : ""}</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
