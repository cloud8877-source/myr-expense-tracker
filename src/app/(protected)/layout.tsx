"use client";

import dynamic from "next/dynamic";
import { Sidebar } from "@/components/sidebar";
import { MonthProvider, useMonth } from "@/components/month-context";

// Dynamically import Header to avoid Radix UI hydration mismatch
const Header = dynamic(() => import("@/components/header").then(mod => ({ default: mod.Header })), {
  ssr: false,
  loading: () => <div className="flex h-16 items-center border-b bg-card px-6" />,
});

function ProtectedLayoutContent({ children }: { children: React.ReactNode }) {
  const { selectedMonth, setSelectedMonth } = useMonth();

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MonthProvider>
      <ProtectedLayoutContent>{children}</ProtectedLayoutContent>
    </MonthProvider>
  );
}
