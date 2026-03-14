"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const growthData = [
  { month: "Jan", instagram: 12000, youtube: 4200, twitter: 8500, linkedin: 3100 },
  { month: "Feb", instagram: 14500, youtube: 4600, twitter: 9100, linkedin: 3400 },
  { month: "Mar", instagram: 16800, youtube: 5100, twitter: 9800, linkedin: 3900 },
  { month: "Apr", instagram: 19200, youtube: 5800, twitter: 10400, linkedin: 4400 },
  { month: "May", instagram: 22400, youtube: 6700, twitter: 11200, linkedin: 4900 },
  { month: "Jun", instagram: 24800, youtube: 8400, twitter: 12100, linkedin: 5600 },
];

const platformComparison = [
  { platform: "Instagram", reach: 245000, engagement: 18400, clicks: 3200 },
  { platform: "X/Twitter", reach: 184000, engagement: 12100, clicks: 8400 },
  { platform: "LinkedIn", reach: 94000, engagement: 8200, clicks: 4100 },
  { platform: "YouTube", reach: 310000, engagement: 21000, clicks: 12000 },
  { platform: "Facebook", reach: 112000, engagement: 4500, clicks: 1800 },
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] p-3 shadow-xl">
      <p className="mb-2 text-[11px] font-medium text-slate-400">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} className="text-[12px]" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export function FollowerGrowthChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorIg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f472b6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f472b6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorYt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorTw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: "11px", color: "#64748b", paddingTop: "20px" }} />
        <Area type="monotone" dataKey="instagram" name="Instagram" stroke="#f472b6" strokeWidth={2} fill="url(#colorIg)" />
        <Area type="monotone" dataKey="youtube" name="YouTube" stroke="#f87171" strokeWidth={2} fill="url(#colorYt)" />
        <Area type="monotone" dataKey="twitter" name="X / Twitter" stroke="#38bdf8" strokeWidth={2} fill="url(#colorTw)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function EngagementBarChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={platformComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="platform" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
        <Legend wrapperStyle={{ fontSize: "11px", color: "#64748b", paddingTop: "10px" }} />
        <Bar dataKey="reach" name="Total Reach" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="engagement" name="Engagement" fill="#10b981" radius={[4, 4, 0, 0]} />
        <Bar dataKey="clicks" name="Link Clicks" fill="#f59e0b" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
