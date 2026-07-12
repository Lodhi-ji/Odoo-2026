"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Package,
  ArrowLeftRight,
  CalendarDays,
  Wrench,
  ClipboardCheck,
  BarChart3,
  Bell,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/org", label: "Organization", icon: Building2 },
  { href: "/assets", label: "Assets", icon: Package },
  { href: "/allocations", label: "Allocations", icon: ArrowLeftRight },
  { href: "/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/maintenance", label: "Maintenance", icon: Wrench },
  { href: "/audits", label: "Audits", icon: ClipboardCheck },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-[#10201e]/10 bg-[#061614] text-teal-50">
      <div className="border-b border-white/5 px-5 py-6">
        <Link href="/" className="block">
          <p className="font-[family-name:var(--font-inter)] text-xl font-bold tracking-tight text-white">
            AssetFlow
          </p>
          <p className="mt-1 font-[family-name:var(--font-jakarta)] text-[10px] font-semibold tracking-wider text-[#4de3b1] uppercase">
            Asset & Resource ERP
          </p>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-3 font-[family-name:var(--font-inter)] text-[14px] font-medium transition-colors",
                active
                  ? "bg-[#0B302A] text-white"
                  : "text-[#667572] hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon
                className={cn(
                  "size-[18px] shrink-0",
                  active ? "text-[#4DE3B1]" : "opacity-70"
                )}
              />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/5 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B302A] font-[family-name:var(--font-inter)] text-sm font-semibold text-[#4DE3B1]">
            SR
          </div>
          <div className="flex flex-col min-w-0">
            <span className="truncate font-[family-name:var(--font-inter)] text-[14px] font-semibold text-white">
              Suyash Rawat
            </span>
            <span className="truncate font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
              Asset Manager
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
