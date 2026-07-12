"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RequestsTable } from "./requests-table";
import { RequestReviewDrawer } from "./request-review-drawer";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

type UnifiedRequest = {
  id: string;
  type: "RETURN" | "TRANSFER" | "MAINTENANCE" | "ALLOCATION" | "BOOKING";
  asset: string;
  assetId: string;
  requestedBy: string;
  department: string;
  submittedOn: string;
  submittedTime: string;
  priority: string;
  status: string;
  sourceStatus: string;
  createdAt: string;
  neededFrom?: string;
  neededUntil?: string;
  reason?: string | null;
};

function mapReturnStatus(s: string) {
  if (s === "REQUESTED") return "PENDING";
  if (s === "APPROVED") return "APPROVED";
  if (s === "REJECTED") return "REJECTED";
  return s;
}

function mapTransferStatus(s: string) {
  if (s === "REQUESTED") return "PENDING";
  if (s === "APPROVED") return "APPROVED";
  if (s === "REJECTED") return "REJECTED";
  return s;
}

function mapMaintenanceStatus(s: string) {
  if (s === "PENDING") return "PENDING";
  if (s === "REJECTED") return "REJECTED";
  if (["APPROVED", "TECHNICIAN_ASSIGNED", "IN_PROGRESS", "COMPLETED"].includes(s))
    return "APPROVED";
  return s;
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function RequestsPageClient() {
  const [requests, setRequests] = useState<UnifiedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");
  const [activeStatus, setActiveStatus] = useState("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [returns, transfers, maintenance, assetRequests] = await Promise.all([
        api<Array<{
          id: string;
          status: string;
          createdAt: string;
          asset: { assetTag: string; name: string };
          requestedBy: { name: string; department?: { name: string } | null };
        }>>("/allocations/return-requests"),
        api<Array<{
          id: string;
          status: string;
          createdAt: string;
          reason?: string | null;
          asset: { assetTag: string; name: string };
          requestedBy?: { name: string } | null;
          fromUser?: { name: string } | null;
        }>>("/allocations/transfers"),
        api<Array<{
          id: string;
          status: string;
          priority: string;
          createdAt: string;
          asset: { assetTag: string; name: string };
          raisedBy: { name: string };
        }>>("/maintenance"),
        api<Array<{
          id: string;
          status: string;
          createdAt: string;
          neededFrom?: string;
          neededUntil?: string;
          reason?: string | null;
          asset: { assetTag: string; name: string };
          requestedBy: { name: string; department?: { name: string } | null };
        }>>("/allocations/asset-requests"),
      ]);

      const unified: UnifiedRequest[] = [
        ...returns.map((r) => ({
          id: r.id,
          type: "RETURN" as const,
          asset: r.asset.name,
          assetId: r.asset.assetTag,
          requestedBy: r.requestedBy.name,
          department: r.requestedBy.department?.name ?? "—",
          submittedOn: formatDate(r.createdAt),
          submittedTime: formatTime(r.createdAt),
          priority: "NORMAL",
          status: mapReturnStatus(r.status),
          sourceStatus: r.status,
          createdAt: r.createdAt,
        })),
        ...transfers.map((t) => ({
          id: t.id,
          type: "TRANSFER" as const,
          asset: t.asset.name,
          assetId: t.asset.assetTag,
          requestedBy: t.requestedBy?.name ?? t.fromUser?.name ?? "—",
          department: "—",
          submittedOn: formatDate(t.createdAt),
          submittedTime: formatTime(t.createdAt),
          priority: "NORMAL",
          status: mapTransferStatus(t.status),
          sourceStatus: t.status,
          createdAt: t.createdAt,
        })),
        ...maintenance.map((m) => ({
          id: m.id,
          type: "MAINTENANCE" as const,
          asset: m.asset.name,
          assetId: m.asset.assetTag,
          requestedBy: m.raisedBy.name,
          department: "—",
          submittedOn: formatDate(m.createdAt),
          submittedTime: formatTime(m.createdAt),
          priority: m.priority,
          status: mapMaintenanceStatus(m.status),
          sourceStatus: m.status,
          createdAt: m.createdAt,
        })),
        ...assetRequests.map((a) => ({
          id: a.id,
          type: "ALLOCATION" as const,
          asset: a.asset.name,
          assetId: a.asset.assetTag,
          requestedBy: a.requestedBy.name,
          department: a.requestedBy.department?.name ?? "—",
          submittedOn: formatDate(a.createdAt),
          submittedTime: formatTime(a.createdAt),
          priority: "NORMAL",
          status: mapReturnStatus(a.status),
          sourceStatus: a.status,
          createdAt: a.createdAt,
          neededFrom: a.neededFrom,
          neededUntil: a.neededUntil,
          reason: a.reason ?? null,
        })),
      ].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      setRequests(unified);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    const row = requests.find((r) => r.id === id);
    if (!row) throw new Error("Request not found");

    const pendingLike =
      row.sourceStatus === "REQUESTED" || row.sourceStatus === "PENDING";
    if (!pendingLike) {
      throw new Error("Only pending requests can be approved or rejected");
    }

    try {
      if (row.type === "RETURN") {
        const path =
          newStatus === "APPROVED"
            ? `/allocations/return-requests/${id}/approve`
            : `/allocations/return-requests/${id}/reject`;
        await api(path, { method: "POST" });
      } else if (row.type === "TRANSFER") {
        const path =
          newStatus === "APPROVED"
            ? `/allocations/transfers/${id}/approve`
            : `/allocations/transfers/${id}/reject`;
        await api(path, { method: "POST" });
      } else if (row.type === "MAINTENANCE") {
        const path =
          newStatus === "APPROVED"
            ? `/maintenance/${id}/approve`
            : `/maintenance/${id}/reject`;
        await api(path, { method: "POST" });
      } else if (row.type === "ALLOCATION") {
        const path =
          newStatus === "APPROVED"
            ? `/allocations/asset-requests/${id}/approve`
            : `/allocations/asset-requests/${id}/reject`;
        await api(path, { method: "POST" });
      } else {
        throw new Error("This request type cannot be actioned here");
      }

      setRequests((prev) =>
        prev.map((req) =>
          req.id === id
            ? { ...req, status: newStatus, sourceStatus: newStatus }
            : req,
        ),
      );
      if (selectedRequest && selectedRequest.id === id) {
        setSelectedRequest({ ...selectedRequest, status: newStatus });
      }
      toast.success(`Request ${newStatus.toLowerCase()}`);
      await load();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Action failed";
      toast.error(message);
      throw e instanceof Error ? e : new Error(message);
    }
  };

  const filteredRequests = requests.filter((req) => {
    const matchesTab = activeTab === "ALL" || req.type === activeTab;
    const matchesStatus = activeStatus === "ALL" || req.status === activeStatus;
    const matchesSearch =
      req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.asset.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesStatus && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 w-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
        <TabsList className="flex h-12 w-full justify-start overflow-x-auto rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
          {[
            { value: "ALL", label: "ALL REQUESTS", count: requests.length },
            { value: "ALLOCATION", label: "ASSET REQUESTS", count: requests.filter((r) => r.type === "ALLOCATION").length },
            { value: "TRANSFER", label: "TRANSFERS", count: requests.filter((r) => r.type === "TRANSFER").length },
            { value: "RETURN", label: "RETURNS", count: requests.filter((r) => r.type === "RETURN").length },
            { value: "MAINTENANCE", label: "MAINTENANCE", count: requests.filter((r) => r.type === "MAINTENANCE").length },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="relative flex items-center gap-2 h-12 shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-jakarta)] text-[12px] font-bold tracking-wider text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0f766e] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none uppercase"
            >
              {tab.label}
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10201E]/5 font-[family-name:var(--font-inter)] text-[10px] font-bold text-[#667572]">
                {tab.count}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
        <div className="relative w-full sm:w-[340px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by request ID, asset, employee..."
            className="h-10 w-full border-[#10201E]/10 pl-9 font-[family-name:var(--font-inter)] text-[13px] bg-white shadow-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeStatus}
            onChange={(e) => setActiveStatus(e.target.value)}
            className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] outline-none shadow-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <Button
            variant="outline"
            onClick={() => void load()}
            className="h-10 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] shadow-sm"
          >
            {loading ? "Loading…" : "Refresh"}
          </Button>
        </div>
      </div>

      <RequestsTable data={filteredRequests} onReview={setSelectedRequest} />

      <RequestReviewDrawer
        open={!!selectedRequest}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
        request={selectedRequest}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
