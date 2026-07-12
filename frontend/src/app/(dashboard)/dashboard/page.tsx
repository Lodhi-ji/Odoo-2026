import { DashboardClientWrapper } from "@/components/dashboard/dashboard-wrapper";
import { AdminDashboardServer } from "@/components/dashboard/admin-dashboard-server";

export default function DashboardPage() {
  return (
    <DashboardClientWrapper 
      adminDashboard={<AdminDashboardServer />} 
    />
  );
}
