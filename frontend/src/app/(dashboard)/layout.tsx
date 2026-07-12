"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { useAuth } from "@/lib/auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  // Show nothing while checking auth (avoids flash of protected content)
  if (loading || !user) {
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
