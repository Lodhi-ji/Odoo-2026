"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { KpiCard } from "@/components/reports/kpi-card";
import { ReturnRequestsTab } from "@/components/return-requests/return-requests-tab";
import { ReturnHistoryTab } from "@/components/return-requests/return-history-tab";
import { api } from "@/lib/api";
import { toast } from "sonner";

type ReturnRequest = {
  id: string;
  status: string;
  createdAt: string;
  reason?: string | null;
  conditionNotes?: string | null;
  asset: { id: string; assetTag: string; name: string; status: string };
  requestedBy: {
    id: string;
    name: string;
    department?: { id: string; name: string } | null;
  };
  approvedBy?: { id: string; name: string } | null;
  allocation: {
    id: string;
    expectedReturnDate: string | null;
    isOverdue: boolean;
    returnedAt: string | null;
  };
};

export default function ReturnRequestsPage() {
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<ReturnRequest[]>("/allocations/return-requests");
      setRequests(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load return requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const kpis = useMemo(() => {
    const pending = requests.filter((r) => r.status === "REQUESTED").length;
    const approved = requests.filter((r) => r.status === "APPROVED").length;
    const rejected = requests.filter((r) => r.status === "REJECTED").length;
    const overdue = requests.filter(
      (r) => r.status === "REQUESTED" && r.allocation.isOverdue,
    ).length;
    return { pending, approved, rejected, overdue };
  }, [requests]);

  const pendingRequests = requests.filter((r) => r.status === "REQUESTED" || r.status === "APPROVED");
  const historyRequests = requests.filter(
    (r) => r.status === "APPROVED" || r.status === "REJECTED",
  );

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Return Requests"
          description="Manage asset return requests, approvals, due dates, and return tracking."
        />
        <Button
          className="h-10 shrink-0 gap-2 bg-[#0B302A] font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#0B302A]/90"
          onClick={() => document.getElementById("create-return-form")?.scrollIntoView({ behavior: "smooth" })}
        >
          <Plus className="size-4" /> Create Return Request
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Pending Requests"
          value={loading ? "—" : String(kpis.pending)}
          trend="neutral"
          trendValue="—"
          comparisonText="awaiting approval"
        />
        <KpiCard
          label="Approved"
          value={loading ? "—" : String(kpis.approved)}
          trend="up"
          trendValue="—"
          comparisonText="approved returns"
        />
        <KpiCard
          label="Overdue Returns"
          value={loading ? "—" : String(kpis.overdue)}
          trend="down"
          trendValue="—"
          comparisonText="past due"
          isNegativeTrend
        />
        <KpiCard
          label="Rejected"
          value={loading ? "—" : String(kpis.rejected)}
          trend="neutral"
          trendValue="—"
          comparisonText="rejected requests"
        />
      </div>

      <Tabs defaultValue="requests" className="mt-8 flex w-full flex-col">
        <TabsList className="flex h-12 w-full justify-start overflow-x-auto rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
          {[
            { value: "requests", label: "Return Requests" },
            { value: "history", label: "Return History" },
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
          <ReturnRequestsTab requests={pendingRequests} onRefresh={load} loading={loading} />
        </TabsContent>

        <TabsContent value="history" className="mt-8 outline-none">
          <ReturnHistoryTab requests={historyRequests} loading={loading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
