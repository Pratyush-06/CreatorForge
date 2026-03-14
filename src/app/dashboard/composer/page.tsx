"use client";

import { useState, useEffect } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Facebook,
  Image as ImageIcon,
  Instagram,
  Linkedin,
  Paperclip,
  Send,
  Sparkles,
  Twitter,
  Video,
  X,
  Youtube,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const platforms = [
  { id: "instagram", icon: Instagram, label: "Instagram", color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  { id: "twitter", icon: Twitter, label: "X / Twitter", color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20" },
  { id: "linkedin", icon: Linkedin, label: "LinkedIn", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { id: "facebook", icon: Facebook, label: "Facebook", color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20" },
  { id: "youtube", icon: Youtube, label: "YouTube", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
];

export default function ComposerPage() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [connectedPlatforms, setConnectedPlatforms] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [mediaUploaded, setMediaUploaded] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [publishResults, setPublishResults] = useState<{ posted: number; failed: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  
  // Real media state
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadedMediaUrl, setUploadedMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);

  useEffect(() => {
    loadConnectedAccounts();
  }, []);

  async function loadConnectedAccounts() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { data: connections } = await supabase
        .from("social_connections")
        .select("platform")
        .eq("user_id", user.id)
        .eq("is_active", true);

      if (connections) {
        const connected = connections.map(c => c.platform);
        setConnectedPlatforms(connected);
      }
    } catch (err) {
      console.error("Error loading connected accounts:", err);
    }
  }

  function togglePlatform(id: string) {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingMedia(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/social/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to upload file");
      }

      setUploadedMediaUrl(result.url);
      setMediaType(result.type);
      setMediaUploaded(true);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(`Failed to upload: ${err.message || "Unknown error"}. Please try again.`);
    } finally {
      setUploadingMedia(false);
    }
  }

  async function handleGenerateAI() {
    if (isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: "Write a high-engagement social media caption about building in public and the latest creator journey update. Include hashtags and a hook.",
          context: `Current draft: ${content}. Platforms: ${selectedPlatforms.join(", ")}`
        }),
      });

      const data = await response.json();
      
      if (data.source === "mock") {
        const reason = data.reason || data.error || "Unknown";
        setError(`Forge AI is in Demo Mode: ${reason}. Showing sample content.`);
        setContent(data.text);
      } else if (data.text) {
        setContent(data.text);
      } else {
        throw new Error("Failed to generate content");
      }
    } catch (err: any) {
      console.error("AI Generation error:", err);
      setError(`AI core connection failure: ${err.message || "Unknown error"}.`);
      // Fallback to static mock if fetch itself fails
      setContent(
        "Excited to announce the next phase of our creator journey! 🚀\n\nWe've been building silently, but it's finally time to share what we've learned about scaling audience engagement. Thread below 👇\n\n#CreatorEconomy #BuildInPublic"
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handlePublish() {
    if (selectedPlatforms.length === 0 || !content.trim()) return;
    
    setIsPublishing(true);
    setError(null);

    try {
      const response = await fetch("/api/social/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platforms: selectedPlatforms,
          content: {
            text: content,
            media: uploadedMediaUrl ? [{ type: mediaType, url: uploadedMediaUrl }] : [],
          },
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to publish");
      }

      setPublishResults({ posted: result.posted, failed: result.failed });

      // Show errors for failed platforms
      const failedResults = result.results?.filter((r: any) => !r.success) || [];
      if (failedResults.length > 0) {
        const errorMessages = failedResults.map((r: any) => `${r.platform}: ${r.error}`).join(", ");
        setError(errorMessages);
      }

      if (result.posted > 0) {
        setShowToast(true);
        setContent("");
        setMediaUploaded(false);
        setUploadedMediaUrl(null);
        setMediaType(null);
        setSelectedPlatforms([]);
      }
      
      setTimeout(() => {
        setShowToast(false);
        setPublishResults(null);
      }, 5000);
    } catch (err: any) {
      console.error("Publish error:", err);
      setError(err.message || "Failed to publish post");
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleSchedule() {
    if (selectedPlatforms.length === 0 || !content.trim() || !scheduledDate || !scheduledTime) return;

    setIsPublishing(true);
    setError(null);

    try {
      const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);

      const response = await fetch("/api/scheduler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platforms: selectedPlatforms,
          content: content,
          mediaUrls: uploadedMediaUrl ? [uploadedMediaUrl] : [],
          scheduledFor: scheduledFor.toISOString(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to schedule post");
      }

      setShowToast(true);
      setContent("");
      setMediaUploaded(false);
      setUploadedMediaUrl(null);
      setMediaType(null);
      setSelectedPlatforms([]);
      setShowScheduleModal(false);
      setScheduledDate("");
      setScheduledTime("");

      setTimeout(() => setShowToast(false), 5000);
    } catch (err: any) {
      console.error("Schedule error:", err);
      setError(err.message || "Failed to schedule post");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <div className="flex h-full flex-col lg:flex-row">
      {/* Editor Main */}
      <div className="flex w-full flex-col border-r border-foreground/[0.05] lg:w-[60%] xl:w-[65%] min-h-full">
        <div className="flex items-center justify-between border-b border-foreground/[0.05] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">New Post</h2>
            <p className="text-[12px] text-slate-400">Compose and publish across channels</p>
          </div>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            Save as draft
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Platforms */}
          <section>
            <p className="mb-3 text-[12px] font-medium uppercase tracking-widest text-slate-500">
              Select destinations
            </p>
            <div className="flex flex-wrap gap-3">
              {platforms.map((p) => {
                const active = selectedPlatforms.includes(p.id);
                const connected = connectedPlatforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => connected && togglePlatform(p.id)}
                    disabled={!connected}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-4 py-2.5 transition-all outline-none",
                      !connected && "opacity-40 cursor-not-allowed",
                      active
                        ? "border-foreground/20 bg-foreground/10"
                        : "border-foreground/[0.06] bg-foreground/[0.02] hover:bg-foreground/[0.04]"
                    )}
                  >
                    <p.icon className={cn("h-4 w-4", active ? p.color : "text-slate-500")} />
                    <span className={cn("text-[13px] font-medium", active ? "text-white" : "text-slate-400")}>
                      {p.label}
                    </span>
                    {!connected && (
                      <span className="text-[10px] text-slate-600 ml-1">(not connected)</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Text area */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12px] font-medium uppercase tracking-widest text-slate-500">
                Caption
              </p>
              <button
                onClick={handleGenerateAI}
                disabled={isGenerating}
                className="flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300 hover:bg-violet-500/20 transition-colors disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                {isGenerating ? "Forge AI is thinking..." : "Write with Forge AI"}
              </button>
            </div>
            <div className="relative rounded-2xl border border-foreground/[0.08] bg-foreground/[0.02] transition-colors focus-within:border-foreground/20">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What do you want to share today?"
                className="w-full resize-none bg-transparent p-4 text-[14px] leading-relaxed text-slate-200 placeholder:text-slate-600 outline-none"
                rows={7}
              />
              <div className="flex items-center justify-between border-t border-foreground/[0.05] px-4 py-2">
                <p className="text-[11px] text-slate-600">
                  {content.length} characters
                </p>
                <p className="text-[11px] text-slate-600">
                  {content.split(/\s+/).filter(Boolean).length} words
                </p>
              </div>
            </div>
          </section>

          {/* Media upload */}
          <section>
            <p className="mb-3 text-[12px] font-medium uppercase tracking-widest text-slate-500">
              Media
            </p>
            {!mediaUploaded ? (
              <div className="relative">
                <input
                  type="file"
                  id="media-upload"
                  className="hidden"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  disabled={uploadingMedia}
                />
                <label
                  htmlFor="media-upload"
                  className={cn(
                    "flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-foreground/[0.08] bg-foreground/[0.01] py-10 transition-colors hover:border-foreground/[0.15] hover:bg-foreground/[0.03]",
                    uploadingMedia && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <div className="flex gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/[0.04]">
                      <ImageIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/[0.04]">
                      <Video className="h-5 w-5 text-slate-400" />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-[13px] font-medium text-slate-300">
                      {uploadingMedia ? "Uploading..." : "Click to upload media"}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">JPG, PNG, MP4 up to 50MB</p>
                  </div>
                </label>
              </div>
            ) : (
              <div className="relative h-48 w-full rounded-2xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] overflow-hidden">
                {mediaType === "video" ? (
                  <video src={uploadedMediaUrl!} className="h-full w-full object-cover" controls />
                ) : (
                  <img src={uploadedMediaUrl!} alt="Preview" className="h-full w-full object-cover" />
                )}
                <button
                  onClick={() => {
                    setMediaUploaded(false);
                    setUploadedMediaUrl(null);
                    setMediaType(null);
                  }}
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-foreground/[0.05] px-6 py-4 flex items-center justify-between bg-foreground/[0.01]">
          <div className="flex items-center gap-3">
            <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-foreground/[0.08] text-slate-400 hover:text-white hover:bg-foreground/[0.05] transition-colors">
              <Paperclip className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col items-end gap-2">
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                className="gap-2" 
                disabled={isPublishing}
                onClick={() => setShowScheduleModal(true)}
              >
                <CalendarDays className="h-4 w-4" />
                Schedule
              </Button>
              <Button 
                variant="gradient" 
                className="gap-2 px-6" 
                onClick={handlePublish}
                disabled={isPublishing || selectedPlatforms.length === 0 || !content.trim()}
              >
                <Send className={cn("h-4 w-4", isPublishing && "animate-pulse")} />
                {isPublishing ? "Publishing..." : "Publish Now"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Sidebar */}
      <div className="hidden w-full flex-col bg-[hsl(222,24%,5%)] lg:flex lg:w-[40%] xl:w-[35%]">
        <div className="border-b border-foreground/[0.05] px-6 py-4">
          <p className="text-[13px] font-medium text-slate-400">Post Preview</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {selectedPlatforms.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05]">
                <Send className="h-5 w-5 text-slate-500" />
              </div>
              <p className="mt-4 text-[13px] font-medium text-slate-400">Select a platform to preview</p>
            </div>
          ) : (
            <div className="space-y-6">
              {selectedPlatforms.map((id) => {
                const p = platforms.find((pl) => pl.id === id)!;
                return (
                  <div key={id} className="rounded-2xl border border-foreground/[0.08] bg-foreground/[0.02] p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", p.bg)}>
                        <p.icon className={cn("h-4 w-4", p.color)} />
                      </div>
                      <div>
                        <p className="text-[13px] font-medium text-white">{p.label} Preview</p>
                        <p className="text-[11px] text-slate-500">CreatorForge Workspace</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-slate-300">
                        {content || "Your caption will appear here..."}
                      </p>
                      
                      {mediaUploaded ? (
                        <div className="h-40 w-full rounded-xl border border-foreground/[0.05] bg-[hsl(222,20%,10%)] flex items-center justify-center">
                          <span className="text-[11px] text-slate-500">Attached Media</span>
                        </div>
                      ) : (
                        <div className="h-32 w-full rounded-xl border border-dashed border-foreground/[0.05] bg-transparent flex items-center justify-center">
                          <span className="text-[11px] text-slate-600">No media attached</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Success Toast */}
      <div className={cn(
        "fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 shadow-xl transition-all duration-300",
        showToast ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0 pointer-events-none"
      )}>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[13px] font-semibold text-white">Post processed</p>
          <p className="text-[11px] text-emerald-400/80">
            {publishResults ? `${publishResults.posted} posted${publishResults.failed > 0 ? `, ${publishResults.failed} failed` : ''}` : 'Action successful'}
          </p>
        </div>
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">Schedule Post</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Date</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-4 py-2 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>
              
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Time</label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-4 py-2 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowScheduleModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="gradient"
                className="flex-1"
                onClick={handleSchedule}
                disabled={!scheduledDate || !scheduledTime || isPublishing}
              >
                {isPublishing ? "Scheduling..." : "Schedule Post"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
