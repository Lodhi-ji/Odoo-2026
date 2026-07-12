import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { KpiCard } from "@/components/reports/kpi-card";
import { ReturnRequestsTab } from "@/components/return-requests/return-requests-tab";
import { ReturnHistoryTab } from "@/components/return-requests/return-history-tab";

export default function ReturnRequestsPage() {
  return (
    <div className="flex w-full flex-col pb-10">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Return Requests"
          description="Manage asset return requests, approvals, due dates, and return tracking."
        />
        <Button className="h-10 shrink-0 gap-2 bg-[#0B302A] font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#0B302A]/90">
          <Plus className="size-4" /> Create Return Request
        </Button>
      </div>

      {/* EXECUTIVE KPI CARDS */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          label="Pending Requests" 
          value="14" 
          trend="up" 
          trendValue="2" 
          comparisonText="vs yesterday" 
        />
        <KpiCard 
          label="Approved Today" 
          value="8" 
          trend="up" 
          trendValue="3" 
          comparisonText="vs yesterday"
        />
        <KpiCard 
          label="Overdue Returns" 
          value="3" 
          trend="down" 
          trendValue="1" 
          comparisonText="vs last week"
          isNegativeTrend 
        />
        <KpiCard 
          label="Completed This Month" 
          value="42" 
          trend="up" 
          trendValue="15%" 
          comparisonText="vs previous month" 
        />
      </div>

      {/* NAVIGATION TABS */}
      <Tabs defaultValue="requests" className="mt-8 flex w-full flex-col">
        <TabsList className="flex h-12 w-full justify-start overflow-x-auto rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
          {[
            { value: "requests", label: "Return Requests" },
            { value: "history", label: "Return History" }
          ].map((tab) => (
            <TabsTrigger 
              key={tab.value}
              value={tab.value} 
              className="relative h-12 shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="requests" className="mt-8 outline-none">
          <ReturnRequestsTab />
        </TabsContent>

        <TabsContent value="history" className="mt-8 outline-none">
          <ReturnHistoryTab />
        </TabsContent>
      </Tabs>

    </div>
  );
}
