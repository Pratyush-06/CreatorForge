"use client";

import { useState, useEffect } from "react";
import {
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  Check,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface SocialPlatform {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  description: string;
  scopes: string[];
}

const platforms: SocialPlatform[] = [
  {
    id: "instagram",
    name: "Instagram",
    icon: Instagram,
    color: "text-pink-400",
    bgColor: "bg-pink-500/10 border-pink-500/20",
    description: "Post photos, reels, and stories. Manage comments and DMs.",
    scopes: ["instagram_basic", "instagram_content_publish", "pages_read_engagement"],
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: Facebook,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10 border-blue-500/20",
    description: "Publish to pages, manage posts, and track engagement.",
    scopes: ["pages_manage_posts", "pages_read_engagement", "pages_show_list"],
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    icon: Twitter,
    color: "text-sky-400",
    bgColor: "bg-sky-500/10 border-sky-500/20",
    description: "Post tweets, threads, and manage your timeline.",
    scopes: ["tweet.read", "tweet.write", "users.read"],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    color: "text-blue-500",
    bgColor: "bg-blue-600/10 border-blue-600/20",
    description: "Share professional content and receive live Company Page activity notifications.",
    scopes: ["openid", "profile", "email", "w_member_social", "rw_organization_admin"],
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: Youtube,
    color: "text-red-400",
    bgColor: "bg-red-500/10 border-red-500/20",
    description: "Upload videos, manage your channel, and track analytics.",
    scopes: ["youtube.upload", "youtube.readonly"],
  },
];

interface ConnectedAccount {
  id: string;
  platform: string;
  platform_username: string;
  platform_display_name: string;
  platform_avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export function SocialConnections() {
  const [connections, setConnections] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);
  const [disconnectingPlatform, setDisconnectingPlatform] = useState<string | null>(null);
  const [syncingLinkedInPages, setSyncingLinkedInPages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadConnections();
    
    // Check for success/error in URL params
    const params = new URLSearchParams(window.location.search);
    const urlError = params.get("error");
    const urlSuccess = params.get("success");
    const platform = params.get("platform");

    if (urlError && platform) {
      setError(`Failed to connect ${platform}: ${urlError}`);
      // Clean URL
      window.history.replaceState({}, "", "/dashboard/settings");
    }

    if (urlSuccess && platform) {
      setSuccessMessage(`Successfully connected ${platform}!`);
      setTimeout(() => setSuccessMessage(null), 5000);
      // Clean URL
      window.history.replaceState({}, "", "/dashboard/settings");
    }
  }, []);

  async function loadConnections() {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("social_connections")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true);

      if (error) throw error;

      setConnections(data || []);
    } catch (err) {
      console.error("Error loading connections:", err);
      setError("Failed to load connected accounts");
    } finally {
      setLoading(false);
    }
  }

  async function handleConnect(platformId: string) {
    setConnectingPlatform(platformId);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Not authenticated");
      }

      // Check if platform uses mock OAuth
      const mockPlatforms = ["instagram", "twitter"];
      if (mockPlatforms.includes(platformId)) {
        // Mock OAuth flow
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Mock successful connection
        const { error: insertError } = await supabase.from("social_connections").insert({
          user_id: user.id,
          platform: platformId,
          platform_user_id: `mock_${platformId}_${Date.now()}`,
          platform_username: `@demo_${platformId}`,
          platform_display_name: `Demo ${platformId.charAt(0).toUpperCase() + platformId.slice(1)} Account`,
          is_active: true,
          access_token: "mock_access_token",
          scopes: platforms.find((p) => p.id === platformId)?.scopes || [],
        });

        if (insertError) throw insertError;

        setSuccessMessage(`Successfully connected ${platformId}!`);
        setTimeout(() => setSuccessMessage(null), 5000);
        await loadConnections();
        setConnectingPlatform(null);
      } else {
        // Real OAuth - redirect to OAuth initiation endpoint
        window.location.href = `/api/auth/connect/${platformId}`;
      }
    } catch (err: any) {
      console.error("Error connecting account:", err);
      setError(err.message || "Failed to connect account");
      setConnectingPlatform(null);
    }
  }

  async function handleDisconnect(connectionId: string, platformId: string) {
    setDisconnectingPlatform(platformId);
    setError(null);

    try {
      const supabase = createClient();

      // Soft delete - set is_active to false
      const { error: updateError } = await supabase
        .from("social_connections")
        .update({ is_active: false })
        .eq("id", connectionId);

      if (updateError) throw updateError;

      // Reload connections
      await loadConnections();
    } catch (err: any) {
      console.error("Error disconnecting account:", err);
      setError(err.message || "Failed to disconnect account");
    } finally {
      setDisconnectingPlatform(null);
    }
  }

  async function handleSyncLinkedInPages() {
    setSyncingLinkedInPages(true);
    setError(null);

    try {
      const response = await fetch("/api/social/linkedin/page-notifications/sync", {
        method: "POST",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to enable LinkedIn Page notifications");
      }

      setSuccessMessage(data.message || "LinkedIn Page notifications synced.");
      setTimeout(() => setSuccessMessage(null), 5000);
      await loadConnections();
    } catch (err: any) {
      console.error("Error syncing LinkedIn page notifications:", err);
      setError(err.message || "Failed to enable LinkedIn Page notifications");
    } finally {
      setSyncingLinkedInPages(false);
    }
  }

  function isConnected(platformId: string): ConnectedAccount | undefined {
    return connections.find((c) => c.platform === platformId);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white mb-2">Connected Accounts</h1>
        <p className="text-sm text-slate-400">
          Connect your social media accounts to publish, schedule, and manage content from one place.
        </p>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <Check className="h-4 w-4 shrink-0" />
          {successMessage}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Platform cards */}
      <div className="space-y-3">
        {platforms.map((platform) => {
          const connection = isConnected(platform.id);
          const isConnecting = connectingPlatform === platform.id;
          const isDisconnecting = disconnectingPlatform === platform.id;

          return (
            <div
              key={platform.id}
              className={cn(
                "rounded-xl border p-5 transition-all",
                connection
                  ? "border-foreground/[0.08] bg-foreground/[0.03]"
                  : "border-foreground/[0.06] bg-foreground/[0.025] hover:border-foreground/[0.1]"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Platform info */}
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border",
                      platform.bgColor
                    )}
                  >
                    <platform.icon className={cn("h-6 w-6", platform.color)} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-[15px] font-semibold text-white">{platform.name}</h3>
                      {connection && (
                        <span className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                          <Check className="h-2.5 w-2.5" />
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-slate-400 mb-2">{platform.description}</p>

                    {connection && (
                      <div className="flex items-center gap-2 text-[12px] text-slate-500">
                        <span>Connected as</span>
                        <span className="font-medium text-slate-300">{connection.platform_username}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action button */}
                <div className="shrink-0 flex items-center gap-2">
                  {connection ? (
                    <>
                      {platform.id === "linkedin" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSyncLinkedInPages}
                          disabled={syncingLinkedInPages}
                          className="border-blue-500/20 bg-blue-500/10 text-blue-200 hover:bg-blue-500/15"
                        >
                          {syncingLinkedInPages ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Syncing...
                            </>
                          ) : (
                            "Sync Page Notifications"
                          )}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDisconnect(connection.id, platform.id)}
                        disabled={isDisconnecting}
                        className="border-foreground/[0.08] bg-foreground/[0.03] hover:bg-foreground/[0.06]"
                      >
                        {isDisconnecting ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Disconnecting...
                          </>
                        ) : (
                          "Disconnect"
                        )}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="gradient"
                      size="sm"
                      onClick={() => handleConnect(platform.id)}
                      disabled={isConnecting}
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          Connect
                          <ExternalLink className="h-3.5 w-3.5" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>

              {/* Scopes info (collapsed by default) */}
              {!connection && (
                <div className="mt-3 pt-3 border-t border-foreground/[0.05]">
                  <p className="text-[11px] text-slate-600 mb-1.5">Permissions requested:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {platform.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-md border border-foreground/[0.05] bg-foreground/[0.02] px-2 py-0.5 text-[10px] text-slate-500"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info box */}
      <div className="rounded-xl border border-dashed border-foreground/[0.08] bg-foreground/[0.015] p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-4 w-4 shrink-0 text-violet-400 mt-0.5" />
          <div className="text-[12px] text-slate-400 leading-relaxed">
            <p className="font-medium text-slate-300 mb-1">OAuth Integration Status</p>
            <p className="mb-2">
              <span className="text-emerald-400">✓ YouTube, LinkedIn & Facebook</span> — Real OAuth configured. Clicking "Connect" will redirect you to the platform's consent screen.
            </p>
            <p>
              <span className="text-amber-400">⚠ Instagram & X</span> — Using mock OAuth (demo mode).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
