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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, type Role } from "@/lib/auth";

// ─── Nav link definitions with RBAC visibility ────────────────────────────────

type NavLink = {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: Role[]; // which roles can see this link
  badge?: React.ReactNode;
};

const ALL_ROLES: Role[] = ["ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD", "EMPLOYEE"];

const NAV_LINKS: NavLink[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    href: "/requests",
    label: "Requests",
    icon: Inbox,
    roles: ["ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"], // EMPLOYEE uses Return Requests instead
    badge: (
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f59e0b] font-[family-name:var(--font-inter)] text-[10px] font-bold text-white">
        7
      </span>
    ),
  },
  {
    href: "/org",
    label: "Organization",
    icon: Building2,
    roles: ["ADMIN"], // only admin
  },
  {
    href: "/assets",
    label: "Assets",
    icon: Package,
    roles: ["ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"], // not employee
  },
  {
    href: "/allocations",
    label: "Allocations",
    icon: ArrowLeftRight,
    roles: ["ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"], // EMPLOYEE does not manage allocations
  },
  {
    href: "/bookings",
    label: "Bookings",
    icon: CalendarDays,
    roles: ALL_ROLES,
  },
  {
    href: "/return-requests",
    label: "Return Requests",
    icon: Undo2,
    roles: ALL_ROLES,
  },
  {
    href: "/maintenance",
    label: "Maintenance",
    icon: Wrench,
    roles: ALL_ROLES,
  },
  {
    href: "/audits",
    label: "Audits",
    icon: ClipboardCheck,
    roles: ["ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"], // not employee
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    roles: ["ADMIN", "ASSET_MANAGER"], // not employee or dept head
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
    roles: ALL_ROLES,
  },
];

// ─── Role display label ───────────────────────────────────────────────────────

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  ASSET_MANAGER: "Asset Manager",
  DEPARTMENT_HEAD: "Department Head",
  EMPLOYEE: "Employee",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  // Filter links by current user's role (show all if no user yet)
  const visibleLinks = NAV_LINKS.filter(
    (link) => !user || link.roles.includes(user.role)
  );

  // Avatar initials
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
      {/* Brand */}
      <div className="border-b border-white/5 px-5 py-6">
        <Link href="/" className="block">
          <p className="font-[family-name:var(--font-inter)] text-xl font-bold tracking-tight text-white">
            AssetFlow
          </p>
          <p className="mt-1 font-[family-name:var(--font-jakarta)] text-[10px] font-semibold tracking-wider text-[#4de3b1] uppercase">
            Asset &amp; Resource ERP
          </p>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {visibleLinks.map((link) => {
          const Icon = link.icon;
          const active =
            pathname === link.href || pathname.startsWith(link.href + "/");
          const label = user?.role === "EMPLOYEE" && (link.label === "Assets" || link.label === "Requests" || link.label === "Bookings")
            ? `My ${link.label}`
            : link.label;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-3 font-[family-name:var(--font-inter)] text-[14px] font-medium transition-colors",
                active
                  ? "bg-[#0B302A] text-white"
                  : "text-[#667572] hover:bg-white/5 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "size-[18px] shrink-0",
                    active ? "text-[#4DE3B1]" : "opacity-70"
                  )}
                />
                {label}
              </div>
              {link.badge && (
                <div className="ml-auto flex items-center">
                  {link.badge}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-white/5 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B302A] font-[family-name:var(--font-inter)] text-sm font-semibold text-[#4DE3B1]">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="truncate font-[family-name:var(--font-inter)] text-[14px] font-semibold text-white">
              {user?.name ?? "Loading…"}
            </span>
            <span className="truncate font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
              {user ? ROLE_LABELS[user.role] : "—"}
            </span>
          </div>
        </div>

        {/* Logout button */}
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
