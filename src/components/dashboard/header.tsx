"use client";

import { Bell, Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

interface HeaderProps {
  title: string;
  subtitle?: string;
  userName?: string;
  onMenuClick?: () => void;
}

export function Header({ title, subtitle, userName = "Creator", onMenuClick }: HeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-foreground/[0.05] bg-[hsl(222,24%,6%)]/80 px-5 backdrop-blur-xl">
      {/* Left: hamburger (mobile) + title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-foreground/[0.05] hover:text-slate-300 transition-colors lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-[14px] font-semibold text-white leading-none">{title}</h1>
          {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
        </div>
      </div>

      {/* Right: search + bell + avatar */}
      <div className="flex items-center gap-2">
        {/* Search trigger */}
        <button className="hidden items-center gap-2 rounded-lg border border-foreground/[0.06] bg-foreground/[0.025] px-3 py-1.5 text-[12px] text-slate-500 transition-colors hover:border-foreground/10 hover:text-slate-400 sm:flex">
          <Search className="h-3.5 w-3.5" />
          Search…
          <kbd className="ml-1 rounded border border-foreground/10 px-1 py-0.5 text-[10px] text-slate-600">⌘K</kbd>
        </button>

        {/* Notification bell */}
        <button className="relative rounded-lg p-1.5 text-slate-500 hover:bg-foreground/[0.05] hover:text-slate-300 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1 top-1 flex h-1.5 w-1.5 rounded-full bg-violet-400" />
        </button>

        {/* Theme Toggle */}
        <ThemeToggle className="ml-1" />

        {/* Avatar */}
        <div className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full gradient-bg text-[11px] font-semibold text-white cursor-pointer"
        )}>
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
