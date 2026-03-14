"use client";

import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Facebook,
  Instagram,
  Linkedin,
  Plus,
  Twitter,
  Youtube,
  Calendar as CalendarIcon,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const platformMap = {
  instagram: { icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  twitter: { icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20" },
  youtube: { icon: Youtube, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
  linkedin: { icon: Linkedin, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  facebook: { icon: Facebook, color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20" },
};

type Platform = keyof typeof platformMap;

export default function SchedulerPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date()); 
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScheduledPosts();
  }, [currentMonth]);

  async function fetchScheduledPosts() {
    setLoading(true);
    try {
      const response = await fetch("/api/scheduler");
      const data = await response.json();
      if (data.success) {
        // Map database format to UI format
        const mappedPosts = data.scheduledPosts.map((p: any) => {
          const date = new Date(p.scheduled_for);
          return {
            id: p.id,
            day: date.getDate(),
            month: date.getMonth(),
            year: date.getFullYear(),
            time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            platforms: p.platforms,
            title: p.content,
          };
        });
        setPosts(mappedPosts);
      }
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  }

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const blanks = Array(firstDayOfMonth).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function handlePrevMonth() {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  }

  function handleNextMonth() {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  }

  return (
    <div className="flex h-full flex-col p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Content Scheduler</h2>
          <p className="text-[13px] text-slate-400">Drag, drop, and plan your cross-platform content</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-foreground/[0.08] bg-foreground/[0.02] p-1">
            <button onClick={handlePrevMonth} className="rounded-lg p-1.5 hover:bg-foreground/[0.05] transition-colors">
              <ChevronLeft className="h-4 w-4 text-slate-400" />
            </button>
            <span className="min-w-[120px] text-center text-[13px] font-medium text-white">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </span>
            <button onClick={handleNextMonth} className="rounded-lg p-1.5 hover:bg-foreground/[0.05] transition-colors">
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
          <Button variant="gradient" className="gap-2">
            <Plus className="h-4 w-4" />
            New post
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 rounded-2xl border border-foreground/[0.08] bg-foreground/[0.01] overflow-hidden flex flex-col">
        {/* Days of week */}
        <div className="grid grid-cols-7 border-b border-foreground/[0.05] bg-foreground/[0.02]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="px-3 py-3 text-center text-[11px] font-medium uppercase tracking-widest text-slate-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid flex-1 grid-cols-7 auto-rows-fr bg-[#0b0e14] relative"> 
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
                <p className="text-sm text-slate-400">Loading schedule...</p>
              </div>
            </div>
          )}
          {blanks.map((_, i) => (
            <div key={`blank-${i}`} className="border-b border-r border-foreground/[0.03] bg-foreground/[0.005]" />
          ))}

          {days.map((day) => {
            const dayPosts = posts.filter((p) => 
                p.day === day && 
                p.month === currentMonth.getMonth() && 
                p.year === currentMonth.getFullYear()
            );
            const today = new Date();
            const isToday = day === today.getDate() && 
                          currentMonth.getMonth() === today.getMonth() &&
                          currentMonth.getFullYear() === today.getFullYear();

            return (
              <div
                key={day}
                className={cn(
                  "border-b border-r border-foreground/[0.03] p-2 transition-colors hover:bg-foreground/[0.02]",
                  isToday && "bg-violet-500/[0.03]"
                )}
              >
                <div className="flex justify-between items-start mb-2">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium",
                      isToday ? "bg-violet-500 text-white shadow-lg shadow-violet-500/40" : "text-slate-400"
                    )}
                  >
                    {day}
                  </span>
                </div>

                <div className="space-y-1.5 overflow-y-auto max-h-[100px] pr-1 scrollbar-thin">
                  {dayPosts.map((post) => {
                    return post.platforms.map((platform: string) => {
                      const p = platformMap[platform as Platform] || platformMap.twitter;
                      return (
                        <div
                          key={`${post.id}-${platform}`}
                          className={cn(
                            "group relative cursor-pointer overflow-hidden rounded-md border p-1.5 transition-all hover:scale-[1.02]",
                            p.bg
                          )}
                          title={`${post.time} - ${post.title}`}
                        >
                          <div className="flex items-center gap-1.5">
                            <p.icon className={cn("h-3 w-3 shrink-0", p.color)} />
                            <span className={cn("truncate text-[10px] font-medium", p.color)}>
                              {post.time}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[10px] text-slate-300 group-hover:text-white">
                            {post.title}
                          </p>
                        </div>
                      );
                    });
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
