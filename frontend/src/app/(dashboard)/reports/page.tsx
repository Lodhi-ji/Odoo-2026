import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { KpiCard } from "@/components/reports/kpi-card";
import { ChartCard } from "@/components/reports/chart-card";
import { UtilizationChart } from "@/components/reports/utilization-chart";
import { StatusDonut } from "@/components/reports/status-donut";
import { TrendsChart } from "@/components/reports/trends-chart";
import { BookingHeatmap } from "@/components/reports/booking-heatmap";
import { DepartmentChart } from "@/components/reports/department-chart";
import { MaintenanceCategoryChart } from "@/components/reports/maintenance-category-chart";
import { AssetPerformanceTable } from "@/components/reports/asset-performance-table";
import { UtilizationBreakdown } from "@/components/reports/utilization-breakdown";
import { InsightCard } from "@/components/reports/insight-card";

export default function ReportsPage() {
  return (
    <div className="flex w-full flex-col pb-10">
      
      {/* 3. PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Reports"
          description="Analyze asset utilization, maintenance trends, resource demand, and operational performance."
        />
        <Button variant="outline" className="h-10 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">
          <Download className="size-4" /> Export Report
        </Button>
      </div>

      {/* 4. GLOBAL REPORT CONTROLS */}
      <div className="mt-8 mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full border-b border-[#10201E]/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="h-9 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
            Last 30 Days <span className="text-[10px]">▼</span>
          </Button>
          <Button variant="outline" className="h-9 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
            All Departments <span className="text-[10px]">▼</span>
          </Button>
          <Button variant="outline" className="h-9 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
            All Categories <span className="text-[10px]">▼</span>
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="h-9 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
            Reset Filters
          </Button>
        </div>
      </div>

      {/* 5. EXECUTIVE KPI CARDS */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          label="Asset Utilization" 
          value="72.4%" 
          trend="up" 
          trendValue="8.2%" 
          comparisonText="vs previous period" 
        />
        <KpiCard 
          label="Maintenance Rate" 
          value="12.8%" 
          trend="down" 
          trendValue="3.1%" 
          comparisonText="vs previous period"
          isNegativeTrend 
        />
        <KpiCard 
          label="Booking Demand" 
          value="184" 
          trend="up" 
          trendValue="14.5%" 
          comparisonText="vs previous period" 
        />
        <KpiCard 
          label="Audit Accuracy" 
          value="94.2%" 
          trend="up" 
          trendValue="2.4%" 
          comparisonText="vs previous period" 
        />
      </div>

      {/* 6. PRIMARY ANALYTICS ROW */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row">
        {/* 7. ASSET UTILIZATION TREND */}
        <ChartCard 
          title="Asset Utilization Trend" 
          description="Percentage of available assets actively allocated or booked over time."
          className="lg:w-[65%]"
        >
          <UtilizationChart />
        </ChartCard>
        
        {/* 8. ASSET STATUS DISTRIBUTION */}
        <ChartCard 
          title="Asset Status Distribution" 
          description="Current lifecycle state across registered assets."
          className="lg:w-[35%]"
        >
          <StatusDonut />
        </ChartCard>
      </div>

      {/* 9. OPERATIONAL TRENDS SECTION */}
      <div className="mt-12 mb-6 flex flex-col gap-1">
        <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Operational Trends</h2>
        <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Track asset reliability, maintenance activity, and allocation performance over time.</p>
      </div>
      <ChartCard 
        title="Maintenance & Allocation Trends"
        className="w-full"
      >
        <TrendsChart />
      </ChartCard>

      {/* 10. RESOURCE BOOKING HEATMAP */}
      <div className="mt-12 mb-6 flex flex-col gap-1">
        <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Booking Intelligence</h2>
        <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Discover peak booking periods and optimize resource capacity.</p>
      </div>
      <ChartCard 
        title="Resource Booking Heatmap"
        description="Discover peak booking periods across days and working hours."
        className="w-full"
      >
        <BookingHeatmap />
      </ChartCard>

      {/* 11, 12, 13. DEPARTMENT & ASSET ANALYSIS SECTION */}
      <div className="mt-12 mb-6 flex flex-col gap-1">
        <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Department & Category Analysis</h2>
        <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Understand distribution of resources and maintenance loads across the organization.</p>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row">
        <ChartCard 
          title="Assets by Department" 
          description="Distribution of registered assets across organizational departments."
          className="lg:w-1/2"
        >
          <DepartmentChart />
        </ChartCard>
        <ChartCard 
          title="Maintenance by Category" 
          description="Asset categories generating the highest maintenance workload."
          className="lg:w-1/2"
        >
          <MaintenanceCategoryChart />
        </ChartCard>
      </div>

      {/* 14, 15. TOP ASSETS ANALYSIS & UTILIZATION BREAKDOWN */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row">
        <ChartCard 
          title="Asset Performance" 
          className="lg:w-2/3"
        >
          <AssetPerformanceTable />
        </ChartCard>
        <ChartCard 
          title="Resource Utilization by Type" 
          className="lg:w-1/3"
        >
          <UtilizationBreakdown />
        </ChartCard>
      </div>

      {/* 16. ACTIONABLE INSIGHTS PANEL */}
      <div className="mt-12 mb-6 flex flex-col gap-1">
        <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Operational Insights</h2>
        <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Key patterns requiring management attention.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InsightCard 
          title="High Idle Capacity"
          description="18 assets have remained unused for more than 30 days."
          linkText="View Idle Assets"
          href="/assets"
        />
        <InsightCard 
          title="Maintenance Concentration"
          description="Electronics account for 42% of all maintenance requests."
          linkText="View Maintenance"
          href="/maintenance"
        />
        <InsightCard 
          title="Peak Booking Demand"
          description="Wednesday between 10:00–12:00 has the highest resource demand."
          linkText="View Bookings"
          href="/bookings"
        />
      </div>

    </div>
  );
}
