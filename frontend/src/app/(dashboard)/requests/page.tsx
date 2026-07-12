import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/reports/kpi-card";
import { RequestsPageClient } from "@/components/requests/requests-page";

export default function RequestsApprovalsPage() {
  return (
    <div className="flex w-full flex-col pb-10">
      
      {/* PAGE HEADER */}
      <PageHeader
        title="Requests & Approvals"
        description="Review incoming requests, resolve pending decisions, and track approval activity."
      />

      {/* KPI CARDS */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          label="PENDING APPROVAL" 
          value="7" 
          trend="down" 
          trendValue="12%" 
          comparisonText="from last week" 
        />
        <KpiCard 
          label="APPROVED TODAY" 
          value="12" 
          trend="up" 
          trendValue="4" 
          comparisonText="vs yesterday"
        />
        <KpiCard 
          label="REJECTED" 
          value="3" 
          trend="neutral"
          trendValue="0"
          comparisonText="vs yesterday"
        />
        <KpiCard 
          label="AVG RESPONSE TIME" 
          value="2.4h" 
          trend="down" 
          trendValue="1.1h" 
          comparisonText="from last week" 
        />
      </div>

      {/* MAIN CLIENT COMPONENT (Tabs, Filters, Table) */}
      <div className="mt-8">
        <RequestsPageClient />
      </div>

    </div>
  );
}
