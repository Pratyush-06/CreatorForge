"use client";

import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const engagementData = [
  { day: "Mon", instagram: 420, linkedin: 180, twitter: 310 },
  { day: "Tue", instagram: 580, linkedin: 240, twitter: 420 },
  { day: "Wed", instagram: 490, linkedin: 310, twitter: 380 },
  { day: "Thu", instagram: 720, linkedin: 280, twitter: 510 },
  { day: "Fri", instagram: 660, linkedin: 390, twitter: 460 },
  { day: "Sat", instagram: 810, linkedin: 220, twitter: 550 },
  { day: "Sun", instagram: 940, linkedin: 260, twitter: 620 },
];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { color: string; name: string; value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-foreground/[0.08] bg-[hsl(222,20%,10%)] p-3 shadow-xl">
      <p className="mb-2 text-[11px] font-medium text-slate-400">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-[12px]" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export default function DashboardChart() {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={engagementData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="grad-ig" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="grad-li" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="grad-tw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<ChartTooltip />} />
        <Area type="monotone" dataKey="instagram" name="Instagram" stroke="#7c3aed" strokeWidth={2} fill="url(#grad-ig)" dot={false} />
        <Area type="monotone" dataKey="linkedin" name="LinkedIn" stroke="#3b82f6" strokeWidth={2} fill="url(#grad-li)" dot={false} />
        <Area type="monotone" dataKey="twitter" name="X" stroke="#0ea5e9" strokeWidth={2} fill="url(#grad-tw)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
