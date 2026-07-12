"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/org", label: "Organization" },
  { href: "/assets", label: "Assets" },
  { href: "/allocations", label: "Allocations" },
  { href: "/bookings", label: "Bookings" },
  { href: "/maintenance", label: "Maintenance" },
  { href: "/audits", label: "Audits" },
  { href: "/reports", label: "Reports" },
  { href: "/notifications", label: "Notifications" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-slate-200 bg-white/80 p-4">
      <Link href="/" className="mb-6 font-serif text-xl text-slate-900">
        AssetFlow
      </Link>
      <nav className="flex flex-1 flex-col gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm transition-colors",
              pathname === link.href
                ? "bg-slate-900 text-white"
                : "text-slate-700 hover:bg-slate-100",
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>
        Login
      </Link>
    </aside>
  );
}
