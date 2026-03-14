"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  Facebook,
  FolderOpen,
  Image,
  Instagram,
  Inbox,
  LayoutDashboard,
  Linkedin,
  PenSquare,
  Settings,
  Twitter,
  Users,
  Youtube,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navSections = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Post Composer", href: "/dashboard/composer", icon: PenSquare },
      { label: "Scheduler", href: "/dashboard/scheduler", icon: CalendarDays },
      { label: "Content Library", href: "/dashboard/library", icon: FolderOpen },
    ],
  },
  {
    label: "Inbox",
    items: [
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
      { label: "DM Inbox", href: "/dashboard/inbox", icon: Inbox },
      { label: "Auto-Engage", href: "/dashboard/auto-engage", icon: Zap },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
      { label: "Thumbnails", href: "/dashboard/thumbnails", icon: Image },
      { label: "AI Copilot", href: "/dashboard/copilot", icon: Bot },
    ],
  },
  {
    label: "Team",
    items: [
      { label: "Team", href: "/dashboard/team", icon: Users },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

const PLATFORM_ICONS: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  instagram: { icon: Instagram, color: "text-pink-400", label: "Instagram" },
  twitter: { icon: Twitter, color: "text-sky-400", label: "X / Twitter" },
  youtube: { icon: Youtube, color: "text-red-400", label: "YouTube" },
  linkedin: { icon: Linkedin, color: "text-blue-400", label: "LinkedIn" },
  facebook: { icon: Facebook, color: "text-indigo-400", label: "Facebook" },
};

interface SidebarProps {
  workspaceName?: string;
  userName?: string;
}

export function Sidebar({ workspaceName = "My Workspace", userName = "Creator" }: SidebarProps) {
  const pathname = usePathname();
  const [connectedPlatforms, setConnectedPlatforms] = useState<{ id: string; label: string; icon: any; color: string }[]>([]);

  useEffect(() => {
    async function loadConnections() {
      try {
        const supabase = createClient();
        const { data: connections } = await supabase
          .from("social_connections")
          .select("platform")
          .eq("is_active", true);

        if (connections) {
          const platforms = connections
            .map((c: { platform: string }) => ({ id: c.platform, ...PLATFORM_ICONS[c.platform] }))
            .filter((p: any) => p.icon); // Filter out any unknown platforms
          setConnectedPlatforms(platforms);
        }
      } catch (err) {
        console.error("Error loading sidebar connections:", err);
      }
    }
    loadConnections();
  }, []);

  return (
    <aside className="flex h-full w-56 flex-col border-r border-foreground/[0.05] bg-[hsl(222,24%,6%)]">
      {/* Logo / workspace */}
      <div className="flex items-center gap-2.5 border-b border-foreground/[0.05] px-4 py-3.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-bg shadow-md shadow-violet-500/30">
          <Zap className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-white">CreatorForge</p>
          <p className="truncate text-[10px] text-slate-500">{workspaceName}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {navSections.map((section) => (
          <div key={section.label} className="mb-4">
            <p className="mb-1 px-2 text-[10px] font-medium uppercase tracking-widest text-slate-600">
              {section.label}
            </p>
            {section.items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-all duration-150",
                    active
                      ? "bg-foreground/[0.07] text-white"
                      : "text-slate-400 hover:bg-foreground/[0.04] hover:text-slate-200"
                  )}
                >
                  <item.icon className={cn("h-3.5 w-3.5 shrink-0", active ? "text-violet-400" : "")} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}

        {/* Connected platforms */}
        <div className="mb-2 mt-2">
          <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-widest text-slate-600">
            Connected
          </p>
          <div className="space-y-0.5">
            {connectedPlatforms.map((p: any) => {
              const active = pathname === `/dashboard/content/${p.id}`;
              return (
                <Link
                  key={p.label}
                  href={`/dashboard/content/${p.id}`}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition-all duration-150",
                    active
                      ? "bg-foreground/[0.07] text-white"
                      : "hover:bg-foreground/[0.04]"
                  )}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  </span>
                  <p.icon className={cn("h-3.5 w-3.5", p.color)} />
                  <span className={cn("text-[12px]", active ? "text-slate-200" : "text-slate-400")}>
                    {p.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* User profile at bottom */}
      <div className="border-t border-foreground/[0.05] px-3 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-bg text-[11px] font-semibold text-white">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-slate-200">{userName}</p>
            <p className="text-[10px] text-slate-500">Owner</p>
          </div>
          <Link href="/dashboard/settings" className="ml-auto text-slate-500 hover:text-slate-300 transition-colors">
            <Settings className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
