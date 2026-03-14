"use client";

import { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  Clock,
  Facebook,
  Filter,
  Instagram,
  Linkedin,
  MessageSquare,
  MoreVertical,
  Paperclip,
  Reply,
  Search,
  Send,
  Sparkles,
  Twitter,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const platformMap = {
  instagram: { icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10" },
  twitter: { icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10" },
  linkedin: { icon: Linkedin, color: "text-blue-400", bg: "bg-blue-500/10" },
  facebook: { icon: Facebook, color: "text-indigo-400", bg: "bg-indigo-500/10" },
  telegram: { icon: Send, color: "text-sky-300", bg: "bg-sky-400/10" },
};

type Platform = keyof typeof platformMap;

interface Message {
  id: string;
  sender: string;
  avatar: string;
  platform: Platform;
  preview: string;
  time: string;
  unread: boolean;
  status: "open" | "resolved" | "snoozed";
}

const DEMO_SYNC_STORAGE_KEY = "creatorforge-demo-social-synced";

export default function InboxPage() {
  const [conversations, setConversations] = useState<Message[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "unread" | "resolved">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const autoSyncAttemptedRef = useRef(false);

  const selectedConvo = conversations.find((c) => c.id === selectedId);

  useEffect(() => {
    void fetchConversations({ autoSyncIfEmpty: true });
  }, []);

  useEffect(() => {
    if (selectedId) {
      fetchMessages(selectedId);
      setConversations(prev => prev.map(c => c.id === selectedId ? { ...c, unread: false } : c));
    } else {
      setMessages([]);
    }
  }, [selectedId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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
        throw new Error(data.error || data.message || "Failed to sync inbox.");
      }

      markDemoActivitySynced();
      setSyncMessage(data.message);
      setTimeout(() => setSyncMessage(null), 5000);
      await fetchConversations({ autoSyncIfEmpty: false });
    } catch (err) {
      console.error("Auto sync failed:", err);
      setError(err instanceof Error ? err.message : "Failed to sync inbox.");
    } finally {
      setIsSyncing(false);
    }
  }

  async function fetchConversations({ autoSyncIfEmpty = false }: { autoSyncIfEmpty?: boolean } = {}) {
    setLoading(true);
    try {
      const response = await fetch("/api/social/inbox");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load inbox.");
      }

      const conversationsData = Array.isArray(data.conversations) ? data.conversations : [];

      setConversations(conversationsData.map((c: any) => ({
        id: c.id,
        sender: c.participant_handle,
        avatar: c.participant_avatar || c.participant_handle.substring(0, 2).replace(/[@_]/g, "").toUpperCase(),
        platform: c.platform as Platform,
        preview: c.last_message_preview,
        time: formatRelativeTime(c.last_activity_at),
        unread: c.unread_count > 0,
        status: c.status as "open" | "resolved" | "snoozed",
      })));
      setError(null);

      if (conversationsData.length > 0 && !selectedId && typeof window !== "undefined" && window.innerWidth >= 640) {
        setSelectedId(conversationsData[0].id);
      }

      if (autoSyncIfEmpty && conversationsData.length === 0 && canAutoSyncDemoActivity()) {
        await autoSyncDemoActivity();
      }
    } catch (err) {
      console.error("Inbox fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to load inbox.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchMessages(id: string) {
    setMessagesLoading(true);
    try {
      const response = await fetch(`/api/social/inbox/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load messages.");
      }

      setMessages(data.messages);
    } catch (err) {
      console.error("Messages fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setMessagesLoading(false);
    }
  }
  
  async function handleSync() {
    setIsSyncing(true);
    setError(null);
    try {
      const response = await fetch("/api/social/simulate", { method: "POST" });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "Failed to sync inbox.");
      }

      markDemoActivitySynced();
      setSyncMessage(data.message);
      await fetchConversations();
      // Auto-dismiss success message
      setTimeout(() => setSyncMessage(null), 5000);
    } catch (err) {
      console.error("Sync failed:", err);
      setError(err instanceof Error ? err.message : "Network error: Failed to reach simulation API.");
    } finally {
      setIsSyncing(false);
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

  async function handleGenerateReply() {
    if (!selectedId || !selectedConvo) return;
    setIsGenerating(true);
    try {
      const threadContent = messages.map(m => `${m.sender_handle === 'me' || m.is_from_me ? 'Me' : selectedConvo.sender}: ${m.content}`).join("\n");
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Draft a professional reply to this conversation thread on ${selectedConvo.platform}:\n\n${threadContent}\n\nKeep it concise and helpful for ${selectedConvo.sender}.`,
          context: `Replying to a direct message thread with ${selectedConvo.sender} on ${selectedConvo.platform}.`
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to draft reply.");
      }

      if (data.text) {
        setReplyText(data.text);
      }
    } catch (err) {
      console.error("AI Generation error:", err);
      setError(err instanceof Error ? err.message : "Failed to draft reply.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSendReply() {
    if (!replyText.trim() || !selectedId) return;
    const tempMsg = { id: 'temp', sender_handle: 'me', content: replyText, is_from_me: true, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, tempMsg]);
    setReplyText("");

    try {
      const response = await fetch("/api/social/inbox/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selectedId, content: tempMsg.content })
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to send reply.");
      }

      setMessages(prev => prev.map(m => m.id === "temp" ? data.message : m));
      setConversations(prev => prev.map(c => c.id === selectedId ? { ...c, preview: tempMsg.content, time: "Just now" } : c));
    } catch (err) {
      console.error("Reply send error:", err);
      setMessages(prev => prev.filter(m => m.id !== "temp"));
      setError(err instanceof Error ? err.message : "Failed to send reply.");
    }
  }

  async function handleMarkResolved() {
    if (!selectedId) return;
    setConversations(prev => prev.map(c => c.id === selectedId ? { ...c, status: "resolved" } : c));
    setSelectedId(null);
  }

  const filtered = conversations.filter((c) => {
    if (activeTab === "unread") return c.unread;
    if (activeTab === "resolved") return c.status === "resolved";
    return c.status === "open";
  });

  return (
    <div className="flex h-full w-full border-t border-foreground/[0.05]">
      {/* Left Sidebar - Conversation List */}
      <div className="flex w-full flex-col border-r border-foreground/[0.05] bg-[hsl(222,24%,5%)] sm:w-80 lg:w-96 shrink-0 h-full">
        {/* Header & Search */}
        <div className="flex flex-col gap-4 border-b border-foreground/[0.05] p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Inbox</h2>
            <div className="flex items-center gap-1">
              <button 
                onClick={handleSync}
                disabled={isSyncing}
                title="Sync conversations"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-foreground/[0.05] hover:text-white transition-colors disabled:opacity-50"
              >
                <RefreshCw className={cn("h-4 w-4", isSyncing && "animate-spin")} />
              </button>
              <button className="rounded-lg p-1.5 text-slate-400 hover:bg-foreground/[0.05] hover:text-white transition-colors">
                <Filter className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Alert messages */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 p-3 animate-in slide-in-from-top-1">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-rose-300 leading-tight">{error}</p>
            </div>
          )}
          {syncMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 animate-in slide-in-from-top-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-emerald-300 leading-tight">{syncMessage}</p>
            </div>
          )}
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] py-2 pl-9 pr-4 text-[13px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-violet-500/40 focus:bg-foreground/[0.04] transition-all"
            />
          </div>

          <div className="flex gap-2">
            {[
              { id: "all", label: "Open" },
              { id: "unread", label: "Unread" },
              { id: "resolved", label: "Resolved" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors",
                  activeTab === tab.id
                    ? "bg-violet-500 text-white"
                    : "bg-foreground/[0.04] text-slate-400 hover:bg-foreground/[0.08] hover:text-slate-300"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto w-full relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-center px-4">
              <CheckCircle2 className="mb-2 h-8 w-8 text-slate-600" />
              <p className="text-[13px] font-medium text-slate-400">All caught up!</p>
              <p className="mt-1 text-[11px] text-slate-500">No conversations in this view.</p>
            </div>
          ) : (
            filtered.map((c) => {
              const p = platformMap[c.platform];
              const active = selectedId === c.id;
              
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={cn(
                    "flex w-full items-start gap-3 border-b border-foreground/[0.02] p-4 text-left transition-colors relative",
                    active ? "bg-foreground/[0.06]" : "bg-transparent hover:bg-foreground/[0.02]",
                    c.unread && !active && "bg-violet-500/[0.02]"
                  )}
                >
                  {c.unread && (
                    <span className="absolute left-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-violet-400" />
                  )}
                  
                  <div className="relative mt-0.5 shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.05] text-[13px] font-semibold text-white">
                      {c.avatar}
                    </div>
                    <div className={cn("absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-[hsl(222,24%,5%)]", p.bg)}>
                      <p.icon className={cn("h-2.5 w-2.5", p.color)} />
                    </div>
                  </div>
                  
                  <div className="min-w-0 flex-1 pl-1">
                    <div className="flex items-center justify-between">
                      <p className={cn("truncate text-[13px]", c.unread ? "font-semibold text-white" : "font-medium text-slate-300")}>
                        {c.sender}
                      </p>
                      <span className="shrink-0 text-[10px] text-slate-500">{c.time}</span>
                    </div>
                    <p className={cn("mt-1 line-clamp-2 text-[12px] leading-relaxed", c.unread ? "text-slate-300" : "text-slate-500")}>
                      {c.preview}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Content - Thread View */}
      {selectedConvo ? (
        <div className="hidden flex-1 flex-col bg-[hsl(222,24%,6%)] sm:flex h-full">
          {/* Thread header */}
          <div className="flex flex-shrink-0 items-center justify-between border-b border-foreground/[0.05] px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.05] text-[13px] font-semibold text-white">
                {selectedConvo.avatar}
              </div>
              <div>
                <p className="text-[14px] font-semibold text-white">{selectedConvo.sender}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {(() => {
                    const pl = platformMap[selectedConvo.platform];
                    return (
                      <span className="flex items-center gap-1.5 text-[11px] text-slate-400 capitalize">
                        <pl.icon className={cn("h-3 w-3", pl.color)} />
                        {selectedConvo.platform}
                      </span>
                    );
                  })()}
                  <span className="h-1 w-1 rounded-full bg-slate-600" />
                  <span className="text-[11px] text-slate-500">1.2m followers</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {selectedConvo.status !== "resolved" && (
                <button 
                  onClick={handleMarkResolved}
                  className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-colors"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Mark resolved
                </button>
              )}
              <button className="flex items-center gap-2 rounded-lg border border-foreground/[0.08] bg-foreground/[0.02] px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-foreground/[0.05] transition-colors">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                Snooze
              </button>
              <button className="ml-2 rounded-lg p-1.5 text-slate-500 hover:bg-foreground/[0.05] transition-colors">
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Thread messages area */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 relative">
            {messagesLoading && messages.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px] z-10">
                <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
              </div>
            ) : (
              <>
                <div className="flex justify-center">
                  <span className="rounded-full bg-foreground/[0.03] px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-slate-500 border border-foreground/[0.05]">
                    Thread Start
                  </span>
                </div>

                {messages.map((m, idx) => {
                  const isMe = m.sender_handle === 'me' || m.is_from_me;
                  return (
                    <div key={m.id || idx} className={cn("flex items-start gap-4", isMe && "justify-end")}>
                      {!isMe && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground/[0.05] text-[11px] font-semibold text-white mt-1">
                          {selectedConvo.avatar}
                        </div>
                      )}
                      
                      <div className={cn("flex flex-col gap-1 max-w-[80%]", isMe && "items-end")}>
                        <div className="flex items-baseline gap-2">
                          {!isMe && <span className="text-[13px] font-medium text-white">{selectedConvo.sender}</span>}
                          <span className="text-[10px] text-slate-500">{formatRelativeTime(m.created_at)}</span>
                          {isMe && <span className="text-[13px] font-medium text-white">You</span>}
                        </div>
                        <div className={cn(
                          "rounded-2xl px-4 py-3 text-[13px] leading-relaxed",
                          isMe 
                            ? "rounded-tr-sm bg-violet-600 text-white" 
                            : "rounded-tl-sm border border-foreground/[0.06] bg-foreground/[0.03] text-slate-200"
                        )}>
                          <p className="whitespace-pre-wrap">{m.content}</p>
                        </div>
                      </div>

                      {isMe && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600/30 text-[11px] font-semibold text-white mt-1 uppercase">
                          me
                        </div>
                      )}
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />

                {/* AI Context Card */}
                {selectedConvo.platform === "instagram" && (
                   <div className="mx-12 my-2 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 flex gap-3 pb-5 relative overflow-hidden">
                     <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-violet-500/10 to-transparent pointer-events-none" />
                     <Sparkles className="h-4 w-4 shrink-0 text-violet-400 mt-0.5" />
                     <div>
                       <p className="text-[12px] font-semibold text-violet-300">Forge AI Context</p>
                       <p className="mt-1 text-[12px] leading-relaxed text-slate-300">
                         {selectedConvo.sender} has high audience overlap (78%). She previously engaged with your posts 4 months ago. This thread on {selectedConvo.platform} is a high-value partnership lead.
                       </p>
                     </div>
                   </div>
                )}
              </>
            )}
          </div>

          {/* Reply input */}
          <div className="border-t border-foreground/[0.05] p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12px] font-medium text-slate-400 flex items-center gap-1.5">
                <Reply className="h-3.5 w-3.5" /> Replying to {selectedConvo.sender}
              </p>
              <button
                onClick={handleGenerateReply}
                disabled={isGenerating}
                className="flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300 hover:bg-violet-500/20 transition-colors disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                {isGenerating ? "Drafting..." : "Draft response with Forge AI"}
              </button>
            </div>
            
            <div className="relative rounded-2xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] transition-colors focus-within:border-foreground/20">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your message..."
                className="w-full resize-none bg-transparent p-4 pb-12 text-[14px] leading-relaxed text-slate-200 placeholder:text-slate-600 outline-none"
                rows={4}
              />
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                <div className="flex items-center gap-1 px-2">
                  <button className="rounded-md p-1.5 text-slate-500 hover:bg-foreground/[0.08] hover:text-slate-300 transition-colors">
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <button className="rounded-md p-1.5 text-slate-500 hover:bg-foreground/[0.08] hover:text-slate-300 transition-colors max-sm:hidden">
                    <span className="font-display text-[12px] font-bold pb-1">AI</span>
                  </button>
                </div>
                <button
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  className="flex items-center gap-2 rounded-lg gradient-bg px-4 py-2 text-[12px] font-medium text-white shadow-md shadow-violet-500/20 hover:shadow-violet-500/30 transition-all disabled:opacity-50 disabled:shadow-none"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden flex-1 items-center justify-center bg-[hsl(222,24%,6%)] sm:flex h-full">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground/[0.03]">
              <MessageSquare className="h-6 w-6 text-slate-600" />
            </div>
            <p className="mt-4 text-[14px] font-medium text-white">Select a conversation</p>
            <p className="mt-1 text-[12px] text-slate-400">Choose a message from the list to start replying.</p>
          </div>
        </div>
      )}
    </div>
  );
}
