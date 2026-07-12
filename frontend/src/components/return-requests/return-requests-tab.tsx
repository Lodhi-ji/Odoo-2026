/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  MoreVertical,
  Eye,
  Check,
  X,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, formatDate } from "@/lib/utils";
import { ReturnDetailsDrawer } from "./return-details-drawer";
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

type ActiveAllocation = {
  id: string;
  allocatedAt: string;
  expectedReturnDate: string | null;
  asset: { id: string; assetTag: string; name: string };
  user?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
};

function mapStatus(status: string) {
  if (status === "REQUESTED") return "Pending";
  if (status === "APPROVED") return "Approved";
  if (status === "REJECTED") return "Rejected";
  return status;
}

function toDrawerShape(req: ReturnRequest) {
  return {
    id: req.id,
    asset: req.asset.name,
    assetTag: req.asset.assetTag,
    requestedBy: req.requestedBy.name,
    department: req.requestedBy.department?.name ?? "—",
    expectedReturn: formatDate(req.allocation.expectedReturnDate),
    submittedOn: formatDate(req.createdAt),
    status: mapStatus(req.status),
    reason: req.reason ?? "—",
    condition: req.conditionNotes ?? "—",
    approvedBy: req.approvedBy?.name ?? "—",
  };
}

export function ReturnRequestsTab({
  requests,
  onRefresh,
  loading,
}: {
  requests: ReturnRequest[];
  onRefresh: () => Promise<void> | void;
  loading?: boolean;
}) {
  const [selectedRequest, setSelectedRequest] = useState<Record<string, any> | null>(null);
  const [allocations, setAllocations] = useState<ActiveAllocation[]>([]);
  const [allocationId, setAllocationId] = useState("");
  const [reason, setReason] = useState("Completed Work");
  const [conditionNotes, setConditionNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const loadAllocations = useCallback(async () => {
    try {
      const data = await api<ActiveAllocation[]>("/allocations?active=true");
      setAllocations(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load allocations");
    }
  }, []);

  useEffect(() => {
    void loadAllocations();
  }, [loadAllocations]);

  const selected = allocations.find((a) => a.id === allocationId);

  const submit = async () => {
    if (!allocationId) {
      toast.error("Select an asset to return");
      return;
    }
    setSubmitting(true);
    try {
      await api(`/allocations/${allocationId}/return-request`, {
        method: "POST",
        body: JSON.stringify({
          reason,
          conditionNotes: conditionNotes || undefined,
        }),
      });
      toast.success("Return request submitted");
      setAllocationId("");
      setConditionNotes("");
      await onRefresh();
      await loadAllocations();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to submit return request");
    } finally {
      setSubmitting(false);
    }
  };

  const approve = async (id: string) => {
    try {
      await api(`/allocations/return-requests/${id}/approve`, { method: "POST" });
      toast.success("Return request approved");
      await onRefresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Approve failed");
    }
  };

  const reject = async (id: string) => {
    try {
      await api(`/allocations/return-requests/${id}/reject`, { method: "POST" });
      toast.success("Return request rejected");
      await onRefresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Reject failed");
    }
  };

  const filtered = requests.filter((req) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      req.asset.name.toLowerCase().includes(q) ||
      req.asset.assetTag.toLowerCase().includes(q) ||
      req.requestedBy.name.toLowerCase().includes(q) ||
      req.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 lg:flex-row" id="create-return-form">
        <div className="flex flex-col rounded-xl border border-[#10201E]/10 bg-white shadow-sm lg:w-2/3">
          <div className="border-b border-[#10201E]/10 px-6 py-5">
            <h2 className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Create Return Request</h2>
            <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Submit a request to return an allocated asset.</p>
          </div>
          
          <div className="flex flex-col gap-6 p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Asset</label>
                <select
                  value={allocationId}
                  onChange={(e) => setAllocationId(e.target.value)}
                  className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]"
                >
                  <option value="">Select asset to return...</option>
                  {allocations.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.asset.name} ({a.asset.assetTag})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Allocated To</label>
                <Input
                  disabled
                  value={selected?.user?.name ?? selected?.department?.name ?? "—"}
                  className="bg-[#f4f7f6]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Return Reason</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]"
                >
                  <option>Completed Work</option>
                  <option>Replacement Issued</option>
                  <option>Transfer</option>
                  <option>No Longer Needed</option>
                  <option>Damaged</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Condition Notes</label>
                <Input
                  value={conditionNotes}
                  onChange={(e) => setConditionNotes(e.target.value)}
                  placeholder="Optional notes"
                  className="h-10 border-[#10201E]/10"
                />
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <Button
                disabled={submitting}
                onClick={submit}
                className="h-10 bg-[#0B302A] px-6 font-[family-name:var(--font-inter)] font-semibold text-white hover:bg-[#0B302A]/90"
              >
                {submitting ? "Submitting…" : "Submit Return Request"}
              </Button>
            </div>
          </div>
        </div>
        
        <div className="flex h-fit flex-col rounded-xl border border-[#10201E]/10 bg-white shadow-sm lg:w-1/3">
          <div className="border-b border-[#10201E]/10 px-6 py-5">
            <h2 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Asset Summary</h2>
          </div>
          <div className="flex flex-col gap-5 p-6">
            {selected ? (
              <>
                <div className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">{selected.asset.name}</span>
                  <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{selected.asset.assetTag}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Allocated To</span>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                      {selected.user?.name ?? selected.department?.name ?? "—"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Department</span>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                      {selected.department?.name ?? "—"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Allocation Date</span>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{formatDate(selected.allocatedAt)}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Expected Return</span>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{formatDate(selected.expectedReturnDate)}</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Select an asset to preview allocation details.</p>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex flex-col rounded-xl border border-[#10201E]/10 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#10201E]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Return Requests</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requests..."
              className="h-9 w-[200px] border-[#10201E]/10 pl-9 font-[family-name:var(--font-inter)] text-[13px]"
            />
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow className="border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-[#f4f7f6]/50">
              <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">ID</TableHead>
              <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Asset</TableHead>
              <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Requested By</TableHead>
              <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Department</TableHead>
              <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Expected Return</TableHead>
              <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Status</TableHead>
              <TableHead className="h-11 w-14 px-5 text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-sm text-[#667572]">
                  {loading ? "Loading…" : "No return requests"}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((req) => {
                const status = mapStatus(req.status);
                return (
                  <TableRow
                    key={req.id}
                    className="cursor-pointer border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
                    onClick={() => setSelectedRequest(toDrawerShape(req))}
                  >
                    <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">
                      {req.id.slice(0, 8)}…
                    </TableCell>
                    <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{req.asset.name}</TableCell>
                    <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{req.requestedBy.name}</TableCell>
                    <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                      {req.requestedBy.department?.name ?? "—"}
                    </TableCell>
                    <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                      {formatDate(req.allocation.expectedReturnDate)}
                    </TableCell>
                    <TableCell className="px-5">
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 font-[family-name:var(--font-inter)] text-[11px] font-semibold",
                        status === "Approved" ? "bg-[#0f766e]/10 text-[#0f766e]" :
                        status === "Pending" ? "bg-[#f59e0b]/10 text-[#f59e0b]" :
                        "bg-[#ef4444]/10 text-[#ef4444]",
                      )}>
                        {status}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" className="size-8 p-0 hover:bg-[#10201E]/5" />}>
                          <MoreVertical className="size-4 text-[#667572]" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem className="font-[family-name:var(--font-inter)] text-[13px]" onClick={() => setSelectedRequest(toDrawerShape(req))}>
                            <Eye className="mr-2 size-4 text-[#667572]" /> View Details
                          </DropdownMenuItem>
                          {req.status === "REQUESTED" && (
                            <>
                              <DropdownMenuItem className="font-[family-name:var(--font-inter)] text-[13px]" onClick={() => void approve(req.id)}>
                                <Check className="mr-2 size-4 text-[#667572]" /> Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem className="font-[family-name:var(--font-inter)] text-[13px] text-red-600 focus:text-red-600" onClick={() => void reject(req.id)}>
                                <X className="mr-2 size-4" /> Reject
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <ReturnDetailsDrawer
        open={!!selectedRequest}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
        request={selectedRequest}
      />
    </div>
  );
}
