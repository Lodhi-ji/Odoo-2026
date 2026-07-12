import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download } from "lucide-react";
import { KpiCard } from "@/components/reports/kpi-card";
import { ChartCard } from "@/components/reports/chart-card";
import { UtilizationChart } from "@/components/reports/utilization-chart";
import { OperationalSummary } from "@/components/reports/operational-summary";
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
      
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Reports"
          description="Analyze asset utilization, maintenance trends, resource demand, and operational performance."
        />
        <Button variant="outline" className="h-10 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">
          <Download className="size-4" /> Export Report
        </Button>
      </div>

      {/* GLOBAL REPORT CONTROLS */}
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

      {/* EXECUTIVE KPI CARDS */}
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

      {/* ANALYTICS NAVIGATION & TABS */}
      <Tabs defaultValue="overview" className="mt-10 flex w-full flex-col">
        <TabsList className="flex h-12 w-full justify-start overflow-x-auto rounded-none border-b border-[#10201E]/10 bg-transparent p-0 sticky top-0 z-10 bg-[#fbfdfc]">
          {[
            { value: "overview", label: "OVERVIEW" },
            { value: "utilization", label: "UTILIZATION" },
            { value: "maintenance", label: "MAINTENANCE" },
            { value: "bookings", label: "BOOKINGS" },
            { value: "departments", label: "DEPARTMENTS" },
            { value: "asset-performance", label: "ASSET PERFORMANCE" }
          ].map((tab) => (
            <TabsTrigger 
              key={tab.value}
              value={tab.value} 
              className="relative h-12 shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-jakarta)] text-[12px] font-semibold tracking-wider text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="mt-8 outline-none flex flex-col gap-8">
          <div className="flex flex-col gap-4 lg:flex-row">
            <ChartCard 
              title="Asset Utilization Trend" 
              description="Percentage of available assets actively allocated or booked over time."
              className="lg:w-[65%]"
            >
              <UtilizationChart />
            </ChartCard>
            
            <ChartCard 
              title="Operational Summary" 
              description="Current lifecycle state across registered assets."
              className="lg:w-[35%]"
            >
              <OperationalSummary />
            </ChartCard>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="lg:w-2/3 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Operational Activity</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572] mb-3">Key metrics requiring attention.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              </div>
            </div>
            
            <div className="lg:w-1/3 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Attention Required</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572] mb-3">Deterministic operational alerts.</p>
              <InsightCard 
                title="Peak Booking Demand"
                description="Wednesday 10:00–12:00 has the highest resource demand."
                linkText="View Bookings"
                href="/bookings"
              />
            </div>
          </div>
        </TabsContent>

        {/* UTILIZATION TAB */}
        <TabsContent value="utilization" className="mt-8 outline-none flex flex-col gap-8">
          <ChartCard 
            title="Asset Utilization Trend" 
            description="Percentage of available assets actively allocated or booked over time."
            className="w-full"
          >
            <UtilizationChart />
          </ChartCard>
          
          <div className="flex flex-col gap-4 lg:flex-row">
            <ChartCard 
              title="Asset Status Distribution" 
              description="Current lifecycle state across registered assets."
              className="lg:w-1/2"
            >
              <StatusDonut />
            </ChartCard>
            <ChartCard 
              title="Resource Utilization by Type" 
              className="lg:w-1/2"
            >
              <UtilizationBreakdown />
            </ChartCard>
          </div>

          <ChartCard title="Asset Performance">
            <AssetPerformanceTable />
          </ChartCard>
        </TabsContent>

        {/* MAINTENANCE TAB */}
        <TabsContent value="maintenance" className="mt-8 outline-none flex flex-col gap-8">
          <ChartCard 
            title="Maintenance & Allocation Trends"
            description="Track asset reliability and allocation performance over time."
            className="w-full"
          >
            <TrendsChart />
          </ChartCard>
          
          <div className="flex flex-col gap-4 lg:flex-row">
            <ChartCard 
              title="Maintenance by Category" 
              description="Asset categories generating the highest maintenance workload."
              className="w-full"
            >
              <MaintenanceCategoryChart />
            </ChartCard>
          </div>
        </TabsContent>

        {/* BOOKINGS TAB */}
        <TabsContent value="bookings" className="mt-8 outline-none flex flex-col gap-8">
          <ChartCard 
            title="Resource Booking Heatmap"
            description="Discover peak booking periods across days and working hours."
            className="w-full"
          >
            <BookingHeatmap />
          </ChartCard>
        </TabsContent>

        {/* DEPARTMENTS TAB */}
        <TabsContent value="departments" className="mt-8 outline-none flex flex-col gap-8">
          <ChartCard 
            title="Assets by Department" 
            description="Distribution of registered assets across organizational departments."
            className="w-full"
          >
            <DepartmentChart />
          </ChartCard>
        </TabsContent>

        {/* ASSET PERFORMANCE TAB */}
        <TabsContent value="asset-performance" className="mt-8 outline-none flex flex-col gap-8">
          <ChartCard 
            title="Asset Performance Ranking" 
            description="Investigate detailed performance across heavily utilized or highly maintained assets."
            className="w-full"
          >
            <AssetPerformanceTable />
          </ChartCard>
        </TabsContent>

      </Tabs>
    </div>
  );
}
