import { DashboardLayoutClient } from "@/components/dashboard/layout-client";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayoutClient title="Overview" subtitle="Your creator workspace at a glance">
      {children}
    </DashboardLayoutClient>
  );
}
