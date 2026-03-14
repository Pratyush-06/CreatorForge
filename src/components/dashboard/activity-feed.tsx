import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";

const platformMap = {
  instagram: { icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10" },
  twitter: { icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10" },
  youtube: { icon: Youtube, color: "text-red-400", bg: "bg-red-500/10" },
  linkedin: { icon: Linkedin, color: "text-blue-400", bg: "bg-blue-500/10" },
  facebook: { icon: Facebook, color: "text-indigo-400", bg: "bg-indigo-500/10" },
};

type Platform = keyof typeof platformMap;

interface ActivityItem {
  id: string;
  platform: Platform;
  type: "published" | "scheduled" | "draft" | "approved";
  title: string;
  time: string;
  engagement?: string;
}

const mockActivity: ActivityItem[] = [
  { id: "1", platform: "instagram", type: "published", title: "Behind-the-scenes reel — studio tour", time: "2h ago", engagement: "1.2k likes" },
  { id: "2", platform: "linkedin", type: "published", title: "Founder journey: what I learned this month", time: "5h ago", engagement: "340 reactions" },
  { id: "3", platform: "twitter", type: "scheduled", title: "Product launch thread — 7 tweets", time: "In 3h" },
  { id: "4", platform: "youtube", type: "scheduled", title: "Monetization tips for creators in 2026", time: "Tomorrow 10 AM" },
  { id: "5", platform: "facebook", type: "draft", title: "Weekly digest carousel — 5 slides", time: "Edited 1h ago" },
  { id: "6", platform: "instagram", type: "approved", title: "Collab post with @brandname", time: "Approved 30m ago" },
];

const typeStyles = {
  published: "bg-emerald-500/10 text-emerald-400",
  scheduled: "bg-violet-500/10 text-violet-400",
  draft: "bg-slate-500/10 text-slate-400",
  approved: "bg-blue-500/10 text-blue-400",
};

export function ActivityFeed() {
  return (
    <div className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.025]">
      <div className="flex items-center justify-between border-b border-foreground/[0.05] px-5 py-3.5">
        <p className="text-[13px] font-semibold text-white">Recent activity</p>
        <button className="text-[11px] text-violet-400 hover:text-violet-300 transition-colors">See all</button>
      </div>
      <div className="divide-y divide-white/[0.04]">
        {mockActivity.map((item) => {
          const p = platformMap[item.platform];
          return (
            <div key={item.id} className="flex items-center gap-3 px-5 py-3 hover:bg-foreground/[0.02] transition-colors">
              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", p.bg)}>
                <p.icon className={cn("h-3.5 w-3.5", p.color)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] text-slate-200">{item.title}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", typeStyles[item.type])}>
                    {item.type}
                  </span>
                  {item.engagement && (
                    <span className="text-[11px] text-slate-500">{item.engagement}</span>
                  )}
                </div>
              </div>
              <span className="shrink-0 text-[11px] text-slate-600">{item.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
