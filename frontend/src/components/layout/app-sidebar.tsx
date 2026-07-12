"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  LogOut,
  Undo2,
  Inbox,
  PackagePlus,
  Briefcase,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, type Role } from "@/lib/auth";

type NavLink = {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: Role[];
};

/** Admin + Asset Manager — full operations */
const OPS: Role[] = ["ADMIN", "ASSET_MANAGER"];

const NAV_LINKS: NavLink[] = [
  // Employee portal
  {
    href: "/my-assets",
    label: "My Assets",
    icon: Briefcase,
    roles: ["EMPLOYEE"],
  },
  {
    href: "/request-asset",
    label: "Request Asset",
    icon: PackagePlus,
    roles: ["EMPLOYEE", "DEPARTMENT_HEAD"],
  },
  {
    href: "/maintenance",
    label: "Maintenance",
    icon: Wrench,
    roles: ["EMPLOYEE"],
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
    roles: ["EMPLOYEE"],
  },

  // Department Head — focused portal
  {
    href: "/assets",
    label: "Assets",
    icon: Package,
    roles: ["DEPARTMENT_HEAD"],
  },
  {
    href: "/team-history",
    label: "Team History",
    icon: Briefcase,
    roles: ["DEPARTMENT_HEAD"],
  },
  {
    href: "/requests",
    label: "Requests",
    icon: Inbox,
    roles: ["DEPARTMENT_HEAD"],
  },
  {
    href: "/bookings",
    label: "Bookings",
    icon: CalendarDays,
    roles: ["DEPARTMENT_HEAD"],
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
    roles: ["DEPARTMENT_HEAD"],
  },

  // Admin / Asset Manager — full staff portal
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: OPS,
  },
  {
    href: "/requests",
    label: "Requests",
    icon: Inbox,
    roles: OPS,
  },
  {
    href: "/org",
    label: "Organization",
    icon: Building2,
    roles: ["ADMIN"],
  },
  {
    href: "/assets",
    label: "Assets",
    icon: Package,
    roles: OPS,
  },
  {
    href: "/allocations",
    label: "Allocations",
    icon: ArrowLeftRight,
    roles: OPS,
  },
  {
    href: "/bookings",
    label: "Bookings",
    icon: CalendarDays,
    roles: OPS,
  },
  {
    href: "/return-requests",
    label: "Return Requests",
    icon: Undo2,
    roles: OPS,
  },
  {
    href: "/maintenance",
    label: "Maintenance",
    icon: Wrench,
    roles: OPS,
  },
  {
    href: "/audits",
    label: "Audits",
    icon: ClipboardCheck,
    roles: OPS,
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    roles: OPS,
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
    roles: OPS,
  },
];

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  ASSET_MANAGER: "Asset Manager",
  DEPARTMENT_HEAD: "Department Head",
  EMPLOYEE: "Employee",
};

function homeForRole(role: Role | undefined) {
  if (role === "EMPLOYEE") return "/my-assets";
  if (role === "DEPARTMENT_HEAD") return "/request-asset";
  return "/dashboard";
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const visibleLinks = NAV_LINKS.filter(
    (link) => !user || link.roles.includes(user.role),
  );

  const initials = user
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "??";

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-[#10201e]/10 bg-[#061614] text-teal-50">
      <div className="border-b border-white/5 px-5 py-6">
        <Link href={homeForRole(user?.role)} className="block">
          <p className="font-[family-name:var(--font-inter)] text-xl font-bold tracking-tight text-white">
            AssetFlow
          </p>
          <p className="mt-1 font-[family-name:var(--font-jakarta)] text-[10px] font-semibold tracking-wider text-[#4de3b1] uppercase">
            Asset &amp; Resource ERP
          </p>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {visibleLinks.map((link) => {
          const Icon = link.icon;
          const active =
            pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={`${link.href}-${link.label}-${link.roles.join(",")}`}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-3 font-[family-name:var(--font-inter)] text-[14px] font-medium transition-colors",
                active
                  ? "bg-[#0B302A] text-white"
                  : "text-[#667572] hover:bg-white/5 hover:text-white",
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "size-[18px] shrink-0",
                    active ? "text-[#4DE3B1]" : "opacity-70",
                  )}
                />
                {link.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/5 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B302A] font-[family-name:var(--font-inter)] text-sm font-semibold text-[#4DE3B1]">
            {initials}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-[family-name:var(--font-inter)] text-[14px] font-semibold text-white">
              {user?.name ?? "Loading…"}
            </span>
            <span className="truncate font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
              {user ? ROLE_LABELS[user.role] : "—"}
            </span>
            {user?.departmentName ? (
              <span className="truncate font-[family-name:var(--font-inter)] text-[11px] text-[#667572]/80">
                {user.departmentName}
              </span>
            ) : null}
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] font-medium text-[#667572] transition-colors hover:bg-white/5 hover:text-red-400"
        >
          <LogOut className="size-[15px] shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
