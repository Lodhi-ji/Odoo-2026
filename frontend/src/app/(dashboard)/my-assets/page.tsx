"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Package, History, Undo2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

type Allocation = {
  id: string;
  allocatedAt: string;
  expectedReturnDate: string | null;
  returnedAt: string | null;
  isOverdue: boolean;
  returnConditionNotes: string | null;
  asset: {
    id: string;
    assetTag: string;
    name: string;
    status: string;
  };
  returnRequests?: Array<{ id: string; status: string }>;
};

export default function MyAssetsPage() {
  const [rows, setRows] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("current");
  const [returnOpen, setReturnOpen] = useState(false);
  const [selected, setSelected] = useState<Allocation | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<Allocation[]>("/allocations");
      setRows(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load assets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const current = useMemo(
    () => rows.filter((r) => !r.returnedAt),
    [rows],
  );
  const history = useMemo(
    () => rows.filter((r) => !!r.returnedAt),
    [rows],
  );

  function openReturn(row: Allocation) {
    setSelected(row);
    setReason("");
    setReturnOpen(true);
  }

  async function submitReturn() {
    if (!selected) return;
    setSaving(true);
    try {
      await api(`/allocations/${selected.id}/return-request`, {
        method: "POST",
        body: JSON.stringify({ reason: reason.trim() || undefined }),
      });
      toast.success("Return request submitted");
      setReturnOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to request return");
    } finally {
      setSaving(false);
    }
  }

  function renderTable(list: Allocation[], mode: "current" | "history") {
    if (loading) {
      return (
        <div className="w-full rounded-2xl border border-[#10201E]/10 bg-white px-6 py-12 text-center">
          <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
            Loading…
          </p>
        </div>
      );
    }

    if (list.length === 0) {
      return (
        <div className="w-full rounded-2xl border border-[#10201E]/10 bg-white px-6 py-12 text-center">
          <Package className="mx-auto mb-3 size-8 text-[#667572]" />
          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
            {mode === "current"
              ? "No assets allocated to you right now"
              : "No allocation history yet"}
          </p>
          <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
            {mode === "current"
              ? "Request an available asset from the Request Asset page."
              : "Returned assets will appear here."}
          </p>
        </div>
      );
    }

    return (
      <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
        <Table className="w-full table-fixed">
          <TableHeader>
            <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
              <TableHead className="w-[28%] px-4 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Asset
              </TableHead>
              <TableHead className="w-[18%] px-4 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Received
              </TableHead>
              <TableHead className="w-[18%] px-4 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                {mode === "current" ? "Expected return" : "Returned"}
              </TableHead>
              <TableHead className="w-[16%] px-4 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Status
              </TableHead>
              {mode === "current" ? (
                <TableHead className="w-[20%] px-4 text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Actions
                </TableHead>
              ) : (
                <TableHead className="w-[20%] px-4" />
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((row) => {
              const pendingReturn = row.returnRequests?.some(
                (r) => r.status === "REQUESTED",
              );
              return (
                <TableRow
                  key={row.id}
                  className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30"
                >
                  <TableCell className="px-4">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                        {row.asset.name}
                      </span>
                      <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                        {row.asset.assetTag}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    {formatDateTime(row.allocatedAt)}
                  </TableCell>
                  <TableCell className="px-4 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    {mode === "current"
                      ? formatDateTime(row.expectedReturnDate)
                      : formatDateTime(row.returnedAt)}
                  </TableCell>
                  <TableCell className="px-4">
                    {mode === "current" ? (
                      pendingReturn ? (
                        <StatusBadge value="RETURN PENDING" />
                      ) : row.isOverdue ? (
                        <StatusBadge value="OVERDUE" />
                      ) : (
                        <StatusBadge value="ALLOCATED" />
                      )
                    ) : (
                      <StatusBadge value="RETURNED" />
                    )}
                  </TableCell>
                  <TableCell className="px-4 text-right">
                    {mode === "current" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pendingReturn}
                        onClick={() => openReturn(row)}
                        className="h-8 gap-1.5 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[12px] text-[#10201E] disabled:opacity-60"
                      >
                        <Undo2 className="size-3.5 shrink-0" />
                        {pendingReturn ? "Return pending" : "Request return"}
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        title="My Assets"
        description="Assets currently with you, and your full receive / return history with dates and times."
      />

      <div className="mt-8 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-[14px] border border-[#10201E]/10 bg-white p-4">
          <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.08em] text-[#667572] uppercase">
            Currently holding
          </p>
          <p className="mt-1.5 font-[family-name:var(--font-inter)] text-[28px] font-semibold text-[#10201E]">
            {current.length}
          </p>
        </div>
        <div className="rounded-[14px] border border-[#10201E]/10 bg-white p-4">
          <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.08em] text-[#667572] uppercase">
            Past allocations
          </p>
          <p className="mt-1.5 font-[family-name:var(--font-inter)] text-[28px] font-semibold text-[#10201E]">
            {history.length}
          </p>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={setTab}
        className="mt-8 flex w-full flex-col gap-0"
      >
        <TabsList className="flex h-12 w-full items-center justify-start gap-8 rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
          <TabsTrigger
            value="current"
            className="relative flex h-full flex-none items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none data-active:border-[#4DE3B1] data-active:bg-transparent data-active:font-semibold data-active:text-[#10201E] data-active:shadow-none"
          >
            <Package className="size-4" /> Current
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="relative flex h-full flex-none items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none data-active:border-[#4DE3B1] data-active:bg-transparent data-active:font-semibold data-active:text-[#10201E] data-active:shadow-none"
          >
            <History className="size-4" /> History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="mt-6 w-full outline-none">
          {renderTable(current, "current")}
        </TabsContent>
        <TabsContent value="history" className="mt-6 w-full outline-none">
          {renderTable(history, "history")}
        </TabsContent>
      </Tabs>

      <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">
              Request return
            </DialogTitle>
            <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
              {selected
                ? `Submit a return request for ${selected.asset.name} (${selected.asset.assetTag}).`
                : "Submit a return request."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 py-2">
            <Label className="font-[family-name:var(--font-inter)] text-[13px]">
              Reason (optional)
            </Label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="No longer needed / project ended…"
              className="font-[family-name:var(--font-inter)]"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReturnOpen(false)}
              className="font-[family-name:var(--font-inter)]"
            >
              Cancel
            </Button>
            <Button
              disabled={saving}
              onClick={() => void submitReturn()}
              className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90"
            >
              {saving ? "Submitting…" : "Submit request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
