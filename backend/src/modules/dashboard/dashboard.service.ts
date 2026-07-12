import { mockKpis, mockOverdue, mockActivity } from "../../shared/mock-data.js";

export class DashboardService {
  async getStats() {
    // In a real application, this would calculate stats from the database
    // For now, we return the mock KPIs
    return mockKpis;
  }

  async getOverdueReturns() {
    // Return mock overdue returns
    return mockOverdue;
  }

  async getRecentActivity() {
    // Return mock recent activity
    return mockActivity;
  }
}
