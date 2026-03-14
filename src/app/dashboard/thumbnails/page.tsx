"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Image,
  Sparkles,
  Loader2,
  Lightbulb,
  Copy,
  Check,
  Youtube,
  Instagram,
  Twitter,
  Linkedin,
  RefreshCw,
  Download,
  Ratio,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Platform = "youtube" | "instagram" | "twitter" | "linkedin";
type AspectRatio = "16:9" | "9:16" | "1:1";

const platforms: { id: Platform; label: string; icon: React.ElementType; color: string; bg: string }[] = [
  { id: "youtube", label: "YouTube", icon: Youtube, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
  { id: "instagram", label: "Instagram", icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  { id: "twitter", label: "X / Twitter", icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20" },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
];

const ratios: { id: AspectRatio; label: string; desc: string }[] = [
  { id: "16:9", label: "16:9", desc: "Landscape" },
  { id: "9:16", label: "9:16", desc: "Portrait" },
  { id: "1:1", label: "1:1", desc: "Square" },
];

const styles = [
  { id: "modern", label: "Modern & Clean" },
  { id: "bold", label: "Bold & Punchy" },
  { id: "minimal", label: "Minimalist" },
  { id: "cinematic", label: "Cinematic" },
  { id: "retro", label: "Retro / Vintage" },
];

interface MeshPoint {
  color: string;
  x: number;
  y: number;
  radius: number;
}

interface ThumbnailData {
  headline: string;
  subtext: string;
  meshGradients: MeshPoint[];
  accentColor: string;
  textColor: string;
  typography: { letterSpacing: number; rotation: number; shadowColor: string };
  glassStyle: { opacity: number; blur: number; border: boolean };
  decor: { stickers: string[]; intensity: number };
  mood: string;
  emotionTrigger: string;
  tips: string[];
}

const CANVAS_SIZES: Record<AspectRatio, { w: number; h: number }> = {
  "16:9": { w: 1280, h: 720 },
  "9:16": { w: 720, h: 1280 },
  "1:1": { w: 1080, h: 1080 },
};

/* ────────── Premium Canvas Renderer ────────── */
function renderThumbnail(canvas: HTMLCanvasElement, data: ThumbnailData, ratio: AspectRatio) {
  const { w, h } = CANVAS_SIZES[ratio];
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // 1. BASE: Dark foundation
  ctx.fillStyle = "#0a0a18";
  ctx.fillRect(0, 0, w, h);

  // 2. MESH GRADIENTS: layered radial gradients for an organic look
  const gradients = data.meshGradients || [
    { color: "#7C3AED", x: 0.2, y: 0.3, radius: 1.0 },
    { color: "#2563EB", x: 0.8, y: 0.7, radius: 0.9 },
    { color: "#1E293B", x: 0.5, y: 0.5, radius: 0.7 },
  ];
  for (const g of gradients) {
    const cx = g.x * w;
    const cy = g.y * h;
    const r = g.radius * Math.max(w, h) * 0.55;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, g.color);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalCompositeOperation = "source-over";

  // 3. NOISE TEXTURE: film grain
  const imageData = ctx.getImageData(0, 0, w, h);
  const pixels = imageData.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const noise = (Math.random() - 0.5) * 25;
    pixels[i] = Math.min(255, Math.max(0, pixels[i] + noise));
    pixels[i + 1] = Math.min(255, Math.max(0, pixels[i + 1] + noise));
    pixels[i + 2] = Math.min(255, Math.max(0, pixels[i + 2] + noise));
  }
  ctx.putImageData(imageData, 0, 0);

  // 4. VIGNETTE: deep, cinematic darkening
  const vigGrad = ctx.createRadialGradient(w / 2, h / 2, w * 0.15, w / 2, h / 2, w * 0.85);
  vigGrad.addColorStop(0, "rgba(0,0,0,0)");
  vigGrad.addColorStop(0.6, "rgba(0,0,0,0.15)");
  vigGrad.addColorStop(1, "rgba(0,0,0,0.65)");
  ctx.fillStyle = vigGrad;
  ctx.fillRect(0, 0, w, h);

  // 5. GLASSMORPHISM TEXT PLATE
  const gs = data.glassStyle || { opacity: 0.2, blur: 15, border: true };
  const plateW = w * 0.75;
  const plateH = ratio === "9:16" ? h * 0.2 : h * 0.35;
  const plateX = (w - plateW) / 2;
  const plateY = (h - plateH) / 2;
  const plateR = 24;

  // Plate fill (frosted glass simulation)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(plateX, plateY, plateW, plateH, plateR);
  ctx.clip();

  // Blurred fill (simulate blur by layering semi-transparent fills)
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = `rgba(255,255,255,${gs.opacity * 0.15})`;
    ctx.fillRect(plateX - i * 2, plateY - i * 2, plateW + i * 4, plateH + i * 4);
  }
  ctx.restore();

  // Glass border
  if (gs.border) {
    ctx.beginPath();
    ctx.roundRect(plateX, plateY, plateW, plateH, plateR);
    ctx.strokeStyle = `rgba(255,255,255,0.15)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Inner glow on glass
  const innerGlow = ctx.createLinearGradient(plateX, plateY, plateX, plateY + plateH);
  innerGlow.addColorStop(0, `rgba(255,255,255,0.08)`);
  innerGlow.addColorStop(1, `rgba(255,255,255,0)`);
  ctx.beginPath();
  ctx.roundRect(plateX, plateY, plateW, plateH, plateR);
  ctx.fillStyle = innerGlow;
  ctx.fill();

  // 6. STICKER EMOJIS (with thick outlines for depth)
  const stickers = data.decor?.stickers || ["🔥", "⚡"];
  const stickerSize = Math.min(w, h) * 0.1;
  ctx.font = `${stickerSize}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const stickerPositions = ratio === "9:16"
    ? [{ x: w * 0.15, y: h * 0.18 }, { x: w * 0.85, y: h * 0.82 }]
    : [{ x: w * 0.1, y: h * 0.2 }, { x: w * 0.9, y: h * 0.8 }];

  stickers.forEach((emoji, i) => {
    if (stickerPositions[i]) {
      const { x, y } = stickerPositions[i];
      // Draw white circular backing
      ctx.beginPath();
      ctx.arc(x, y, stickerSize * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Draw emoji
      ctx.fillText(emoji, x, y);
    }
  });

  // 7. HEADLINE TEXT (multi-layer shadows + letter spacing)
  const typo = data.typography || { letterSpacing: 0.02, rotation: 0, shadowColor: "rgba(0,0,0,0.8)" };
  const headlineSize = ratio === "9:16"
    ? Math.min(w * 0.16, 110)
    : Math.min(w * 0.085, 95);

  ctx.save();
  ctx.translate(w / 2, h / 2 - (data.subtext ? headlineSize * 0.15 : 0));
  ctx.rotate((typo.rotation || 0) * Math.PI / 180);
  ctx.font = `900 ${headlineSize}px "Inter", "Segoe UI", "Arial Black", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (typeof ctx.letterSpacing !== "undefined") {
    ctx.letterSpacing = `${(typo.letterSpacing || 0) * headlineSize}px`;
  }

  // Shadow layers (3-deep for depth)
  ctx.fillStyle = typo.shadowColor || "rgba(0,0,0,0.8)";
  ctx.fillText(data.headline, 4, 6);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillText(data.headline, 2, 3);

  // Accent stroke (colored outline)
  ctx.strokeStyle = data.accentColor || "#F59E0B";
  ctx.lineWidth = 3;
  ctx.strokeText(data.headline, 0, 0);

  // Main headline
  ctx.fillStyle = data.textColor || "#FFFFFF";
  ctx.fillText(data.headline, 0, 0);
  ctx.restore();

  // 8. SUBTEXT
  if (data.subtext) {
    const subSize = headlineSize * 0.32;
    ctx.font = `600 ${subSize}px "Inter", "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillText(data.subtext, w / 2 + 1, h / 2 + headlineSize * 0.5 + 1);
    ctx.fillStyle = data.textColor || "#fff";
    ctx.globalAlpha = 0.8;
    ctx.fillText(data.subtext, w / 2, h / 2 + headlineSize * 0.5);
    ctx.globalAlpha = 1;
  }

  // 9. ACCENT BAR at bottom
  const barGrad = ctx.createLinearGradient(0, h - 5, w, h - 5);
  barGrad.addColorStop(0, data.accentColor || "#F59E0B");
  barGrad.addColorStop(0.5, gradients[0]?.color || "#7C3AED");
  barGrad.addColorStop(1, data.accentColor || "#F59E0B");
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, h - 5, w, 5);

  // 10. WATERMARK
  ctx.globalAlpha = 0.35;
  const wmSize = Math.min(w, h) * 0.018;
  ctx.font = `700 ${wmSize}px "Inter", sans-serif`;
  ctx.textAlign = "right";
  ctx.fillStyle = "#fff";
  ctx.fillText("CreatorForge", w - 15, h - 15);
  ctx.globalAlpha = 1;
}

/* ────────── Page Component ────────── */
export default function ThumbnailGeneratorPage() {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [style, setStyle] = useState("modern");
  const [ratio, setRatio] = useState<AspectRatio>("16:9");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<ThumbnailData | null>(null);
  const [copied, setCopied] = useState(false);
  const [source, setSource] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawThumbnail = useCallback(() => {
    if (result && canvasRef.current) {
      renderThumbnail(canvasRef.current, result, ratio);
    }
  }, [result, ratio]);

  useEffect(() => {
    drawThumbnail();
  }, [drawThumbnail]);

  async function handleGenerate() {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setResult(null);
    try {
      const res = await fetch("/api/ai/thumbnail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, platform, style, ratio }),
      });
      const data = await res.json();
      if (data.success) {
        setResult(data.thumbnail);
        setSource(data.source);
      }
    } catch (err) {
      console.error("Thumbnail generation failed:", err);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleDownload() {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `thumbnail-${ratio.replace(":", "x")}-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  }

  function handleCopy() {
    if (!result) return;
    const colors = result.meshGradients?.map(g => g.color).join(", ") || "";
    const text = `THUMBNAIL: ${result.headline}\nSubtext: ${result.subtext}\nColors: ${colors}\nAccent: ${result.accentColor}\nMood: ${result.mood}\nEmotion: ${result.emotionTrigger}\n\nTips:\n${result.tips.map((t, i) => `${i + 1}. ${t}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const previewAspect = ratio === "16:9" ? "aspect-video" : ratio === "9:16" ? "aspect-[9/16]" : "aspect-square";

  return (
    <div className="flex h-full flex-col p-6 w-full border-t border-foreground/[0.05] overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white flex items-center gap-2">
            <Image className="h-6 w-6 text-violet-400" />
            Thumbnail Generator
          </h2>
          <p className="text-[13px] text-slate-400 mt-1">
            AI-powered visual thumbnails for your content
          </p>
        </div>
        {source === "gemini" && (
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <Sparkles className="h-3 w-3" />
            Powered by Gemini AI
          </span>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr,1fr]">
        {/* Left: Controls */}
        <div className="space-y-5">
          {/* Topic */}
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-slate-300 uppercase tracking-wider">
              Video / Post Topic
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., How I Built a SaaS in 7 Days, Tips for Instagram Reels growth..."
              className="w-full rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] p-4 text-[14px] text-slate-200 placeholder:text-slate-600 outline-none focus:border-violet-500/40 focus:bg-foreground/[0.04] transition-all resize-none"
              rows={3}
            />
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Ratio className="h-3.5 w-3.5 text-violet-400" />
              Aspect Ratio
            </label>
            <div className="flex gap-2">
              {ratios.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRatio(r.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border px-5 py-3 transition-all",
                    ratio === r.id
                      ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
                      : "border-foreground/[0.06] bg-foreground/[0.02] text-slate-400 hover:bg-foreground/[0.05]"
                  )}
                >
                  <span className="text-[14px] font-bold">{r.label}</span>
                  <span className="text-[10px] opacity-70">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-slate-300 uppercase tracking-wider">Platform</label>
            <div className="flex flex-wrap gap-2">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPlatform(p.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-[12px] font-medium transition-all",
                    platform === p.id
                      ? `${p.bg} ${p.color}`
                      : "border-foreground/[0.06] bg-foreground/[0.02] text-slate-400 hover:bg-foreground/[0.05]"
                  )}
                >
                  <p.icon className="h-3.5 w-3.5" />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-slate-300 uppercase tracking-wider">Visual Style</label>
            <div className="flex flex-wrap gap-2">
              {styles.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-medium transition-all",
                    style === s.id
                      ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
                      : "border-foreground/[0.06] bg-foreground/[0.02] text-slate-400 hover:bg-foreground/[0.05]"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate */}
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || isGenerating}
            className="flex w-full items-center justify-center gap-2 rounded-xl gradient-bg px-6 py-3 text-[14px] font-semibold text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:scale-[1.01] transition-all disabled:opacity-50 disabled:shadow-none disabled:scale-100"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Thumbnail...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Thumbnail
              </>
            )}
          </button>

          {/* Tips panel */}
          {result && (
            <div className="rounded-2xl border border-foreground/[0.08] bg-foreground/[0.02] p-5 space-y-3 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Pro Tips</span>
              </div>
              <div className="space-y-2">
                {result.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-[10px] font-semibold text-violet-400">
                      {i + 1}
                    </span>
                    <p className="text-[12px] text-slate-300 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold text-amber-300">Emotion Trigger</p>
                  <p className="text-[12px] text-slate-300 mt-0.5">{result.emotionTrigger}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Canvas Preview */}
        <div className="space-y-4">
          <div className={cn(
            "relative w-full overflow-hidden rounded-2xl border border-foreground/[0.08] bg-[hsl(222,24%,4%)]",
            !result && !isGenerating && "flex items-center justify-center min-h-[300px]"
          )}>
            {/* Empty State */}
            {!result && !isGenerating && (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 mb-4">
                  <Image className="h-7 w-7 text-violet-400" />
                </div>
                <p className="text-[14px] font-medium text-slate-300">Your thumbnail will appear here</p>
                <p className="text-[12px] text-slate-500 mt-1 max-w-[220px]">
                  Enter a topic and click generate to create an AI-designed thumbnail.
                </p>
              </div>
            )}

            {/* Skeleton Loading */}
            {isGenerating && (
              <div className={cn("w-full relative", previewAspect)}>
                <div className="absolute inset-0">
                  {/* Animated mesh gradient skeleton */}
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-900/40 via-slate-800/60 to-blue-900/40 animate-pulse" />
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-violet-500/10 to-transparent animate-pulse" style={{ animationDelay: "300ms" }} />

                  {/* Skeleton content */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                    {/* Glass plate skeleton */}
                    <div className="w-3/4 rounded-2xl border border-foreground/[0.06] bg-foreground/[0.03] p-6 backdrop-blur-sm animate-pulse">
                      <div className="h-10 w-4/5 mx-auto rounded-lg bg-foreground/[0.08] animate-pulse mb-3" />
                      <div className="h-5 w-3/5 mx-auto rounded-md bg-foreground/[0.05] animate-pulse" />
                    </div>

                    {/* Sticker skeletons */}
                    <div className="flex gap-6">
                      <div className="h-12 w-12 rounded-full bg-foreground/[0.04] animate-pulse" />
                      <div className="h-12 w-12 rounded-full bg-foreground/[0.04] animate-pulse" style={{ animationDelay: "200ms" }} />
                    </div>

                    {/* Status */}
                    <div className="flex items-center gap-2 mt-2">
                      <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                      <p className="text-[12px] text-violet-300 font-medium">Forge AI is designing...</p>
                    </div>
                  </div>

                  {/* Bottom bar skeleton */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500/30 via-blue-500/30 to-violet-500/30 animate-pulse" />
                </div>
              </div>
            )}

            {/* Canvas (rendered thumbnail) */}
            {result && !isGenerating && (
              <canvas
                ref={canvasRef}
                className="w-full h-auto rounded-2xl animate-in fade-in zoom-in-95 duration-500"
              />
            )}
          </div>

          {/* Action Buttons */}
          {result && !isGenerating && (
            <div className="flex gap-2 animate-in fade-in slide-in-from-bottom-2">
              <button
                onClick={handleDownload}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl gradient-bg px-4 py-2.5 text-[13px] font-medium text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all"
              >
                <Download className="h-4 w-4" />
                Download PNG
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] px-4 py-2.5 text-[13px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-all"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex items-center gap-2 rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] px-4 py-2.5 text-[13px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-all"
              >
                <RefreshCw className="h-4 w-4" />
                Redo
              </button>
            </div>
          )}

          {/* Color Palette Preview */}
          {result && !isGenerating && (
            <div className="rounded-2xl border border-foreground/[0.08] bg-foreground/[0.02] p-4 animate-in fade-in slide-in-from-bottom-2">
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-3">Design Palette</p>
              <div className="flex gap-3">
                {[
                  ...(result.meshGradients || []).map(g => g.color),
                  result.accentColor,
                ].filter(Boolean).map((color, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div
                      className="h-10 w-10 rounded-lg border border-foreground/10 shadow-inner cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                    <span className="text-[10px] text-slate-500 font-mono">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
