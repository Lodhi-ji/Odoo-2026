"use client";

import { useAuth } from "@/lib/auth";
import { EmployeeDashboard } from "./employee-dashboard";

export function DashboardClientWrapper({ adminDashboard }: { adminDashboard: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) return null;
  
  if (user?.role === "EMPLOYEE") {
    return <EmployeeDashboard />;
  }
  
  return <>{adminDashboard}</>;
}
