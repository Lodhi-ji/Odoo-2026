import { AppSidebar } from "@/components/layout/app-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F4F7F6]">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="relative flex-1 overflow-auto p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
