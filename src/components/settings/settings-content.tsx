"use client";

import { useState, useEffect } from "react";
import { User, Mail, Building2, Users, Bell, Shield, CreditCard } from "lucide-react";
import { SocialConnections } from "./social-connections";
import { ProfileSettings } from "./profile-settings";
import { cn } from "@/lib/utils";

type SettingsTab = "profile" | "connections" | "workspace" | "notifications" | "security" | "billing";

const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "connections", label: "Connected Accounts", icon: Users },
  { id: "workspace", label: "Workspace", icon: Building2 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
];

export function SettingsContent() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("connections");

  return (
    <div className="flex h-full">
      {/* Sidebar tabs */}
      <div className="w-56 shrink-0 border-r border-foreground/[0.05] bg-[hsl(222,24%,7%)] p-4">
        <div className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-all",
                activeTab === tab.id
                  ? "bg-foreground/[0.07] text-white"
                  : "text-slate-400 hover:bg-foreground/[0.04] hover:text-slate-200"
              )}
            >
              <tab.icon className={cn("h-4 w-4", activeTab === tab.id ? "text-violet-400" : "")} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl p-8">
          {activeTab === "profile" && <ProfileSettings />}
          {activeTab === "connections" && <SocialConnections />}
          {activeTab === "workspace" && <ComingSoonTab title="Workspace Settings" />}
          {activeTab === "notifications" && <ComingSoonTab title="Notification Preferences" />}
          {activeTab === "security" && <ComingSoonTab title="Security Settings" />}
          {activeTab === "billing" && <ComingSoonTab title="Billing & Plans" />}
        </div>
      </div>
    </div>
  );
}

function ComingSoonTab({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.025] p-8 text-center">
      <h2 className="text-xl font-semibold text-white mb-2">{title}</h2>
      <p className="text-sm text-slate-400">This section is coming soon.</p>
    </div>
  );
}
