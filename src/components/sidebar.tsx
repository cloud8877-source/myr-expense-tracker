"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Receipt,
  PiggyBank,
  Settings,
  Download,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Expenses", href: "/expenses", icon: Receipt },
  { name: "Budgets", href: "/budgets", icon: PiggyBank },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    // Use hard redirect to ensure cookies are fully cleared
    window.location.href = "/login";
  };

  return (
    <div className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar/80 backdrop-blur-2xl">
      {/* Window Controls / Title Bar Placeholder */}
      <div className="flex h-12 items-center px-4">
        {/* <div className="flex gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500/20 hover:bg-red-500 border border-red-600/20" />
          <div className="h-3 w-3 rounded-full bg-yellow-500/20 hover:bg-yellow-500 border border-yellow-600/20" />
          <div className="h-3 w-3 rounded-full bg-green-500/20 hover:bg-green-500 border border-green-600/20" />
        </div> */}
      </div>
      
      {/* Logo */}
      <div className="px-4 pb-2">
         <h1 className="text-sm font-semibold text-sidebar-foreground/70 tracking-tight">MYR Expense Tracker</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 p-3">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground active:scale-[0.98]"
              )}
            >
              <item.icon className="h-4 w-4" strokeWidth={2} />
              {item.name}
            </Link>
          );
        })}

        <Separator className="my-3 opacity-50" />

        <Link
          href="/expenses?export=true"
          className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground active:scale-[0.98] transition-all"
        >
          <Download className="h-4 w-4" strokeWidth={2} />
          Export
        </Link>
      </nav>

      {/* Sign out button */}
      <div className="p-3 border-t border-sidebar-border/50">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2.5 text-[13px] h-9 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground font-medium"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" strokeWidth={2} />
          Sign out
        </Button>
      </div>
    </div>
  );
}

