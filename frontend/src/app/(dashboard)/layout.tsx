"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { useAuth, type Role } from "@/lib/auth";

const EMPLOYEE_ALLOWED = new Set([
  "/my-assets",
  "/request-asset",
  "/maintenance",
  "/notifications",
]);

const DEPARTMENT_HEAD_ALLOWED = new Set([
  "/request-asset",
  "/assets",
  "/team-history",
  "/requests",
  "/bookings",
  "/notifications",
]);

const ROLE_HOME: Record<Role, string> = {
  EMPLOYEE: "/my-assets",
  DEPARTMENT_HEAD: "/request-asset",
  ASSET_MANAGER: "/dashboard",
  ADMIN: "/dashboard",
};

function isAllowed(pathname: string, allowed: Set<string>) {
  return (
    allowed.has(pathname) ||
    [...allowed].some((p) => pathname.startsWith(p + "/"))
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "EMPLOYEE" && !isAllowed(pathname, EMPLOYEE_ALLOWED)) {
      router.replace(ROLE_HOME.EMPLOYEE);
      return;
    }

    if (
      user.role === "DEPARTMENT_HEAD" &&
      !isAllowed(pathname, DEPARTMENT_HEAD_ALLOWED)
    ) {
      router.replace(ROLE_HOME.DEPARTMENT_HEAD);
    }
  }, [user, loading, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7F6]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B302A] border-t-[#4DE3B1]" />
      </div>
    );
  }

  const blocked =
    (user.role === "EMPLOYEE" && !isAllowed(pathname, EMPLOYEE_ALLOWED)) ||
    (user.role === "DEPARTMENT_HEAD" &&
      !isAllowed(pathname, DEPARTMENT_HEAD_ALLOWED));

  if (blocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7F6]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B302A] border-t-[#4DE3B1]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7F6]">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="relative flex-1 overflow-auto p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
