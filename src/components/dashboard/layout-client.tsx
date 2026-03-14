"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { createClient } from "@/lib/supabase/client";

interface DashboardLayoutClientProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export function DashboardLayoutClient({ children, title, subtitle }: DashboardLayoutClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userName, setUserName] = useState("Creator");
  const [workspaceName, setWorkspaceName] = useState("My Workspace");

  useEffect(() => {
    async function loadUserInfo() {
      try {
        // Always fetch the real authenticated user first
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user?.user_metadata?.full_name) {
          setUserName(user.user_metadata.full_name);
        } else if (user?.email) {
          setUserName(user.email.split("@")[0]);
        } else {
          // Fallback to localStorage only if no Supabase user info
          const stored = localStorage.getItem("cf_onboarding");
          if (stored) {
            const data = JSON.parse(stored);
            if (data.fullName) setUserName(data.fullName);
          }
        }

        // Workspace name from localStorage (workspace is not user-specific in this flow)
        const stored = localStorage.getItem("cf_onboarding");
        if (stored) {
          const data = JSON.parse(stored);
          if (data.workspaceName) setWorkspaceName(data.workspaceName);
        }
      } catch {}
    }
    loadUserInfo();
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[hsl(222,24%,6%)]">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar workspaceName={workspaceName} userName={userName} />
      </div>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          title={title}
          subtitle={subtitle}
          userName={userName}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
