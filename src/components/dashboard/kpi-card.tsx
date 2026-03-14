import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  label: string;
  value: string;
  sub?: string;
  trend?: string;
  trendUp?: boolean;
}

export function KpiCard({
  icon: Icon,
  iconColor = "text-violet-400",
  iconBg = "border-violet-500/20 bg-violet-500/10",
  label,
  value,
  sub,
  trend,
  trendUp = true,
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] p-4 transition-all hover:border-foreground/[0.1] hover:bg-foreground/[0.04]">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg border", iconBg)}>
          <Icon className={cn("h-4 w-4", iconColor)} />
        </div>
        {trend && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-medium",
              trendUp
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            )}
          >
            {trendUp ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-[10px] uppercase tracking-widest text-slate-500">{label}</p>
        <p className="mt-1.5 text-2xl font-semibold text-white">{value}</p>
        {sub && <p className="mt-0.5 text-[11px] text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}
