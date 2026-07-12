import { AppSidebar } from "@/components/layout/app-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#eef3f1]">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(26,107,92,0.08),_transparent_50%)]" />
        <main className="relative flex-1 overflow-auto p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
