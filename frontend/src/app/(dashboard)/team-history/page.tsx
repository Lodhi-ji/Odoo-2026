"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { History, Package } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

type Allocation = {
  id: string;
  allocatedAt: string;
  expectedReturnDate: string | null;
  returnedAt: string | null;
  isOverdue: boolean;
  asset: {
    id: string;
    assetTag: string;
    name: string;
    status: string;
    category?: { name: string } | null;
  };
  user?: {
    id: string;
    name: string;
    email: string;
    department?: { id: string; name: string } | null;
  } | null;
  department?: { id: string; name: string } | null;
};

export default function TeamHistoryPage() {
  const [rows, setRows] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("current");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<Allocation[]>("/allocations");
      setRows(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const current = useMemo(() => rows.filter((r) => !r.returnedAt), [rows]);
  const history = useMemo(() => rows.filter((r) => !!r.returnedAt), [rows]);

  function renderTable(list: Allocation[], mode: "current" | "history") {
    if (loading) {
      return (
        <div className="rounded-2xl border border-[#10201E]/10 bg-white px-6 py-12 text-center text-[14px] text-[#667572]">
          Loading…
        </div>
      );
    }

    if (list.length === 0) {
      return (
        <div className="rounded-2xl border border-[#10201E]/10 bg-white px-6 py-12 text-center">
          <Package className="mx-auto mb-3 size-8 text-[#667572]" />
          <p className="text-[14px] font-medium text-[#10201E]">
            {mode === "current"
              ? "No active holdings for your department"
              : "No past holdings yet"}
          </p>
          <p className="mt-1 text-[13px] text-[#667572]">
            {mode === "current"
              ? "When department members receive assets, they appear here."
              : "Returned assets held by your team will show up here."}
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
        <Table className="w-full table-fixed">
          <TableHeader>
            <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
              <TableHead className="w-[24%] px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Asset
              </TableHead>
              <TableHead className="w-[20%] px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Employee
              </TableHead>
              <TableHead className="w-[18%] px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Received
              </TableHead>
              <TableHead className="w-[18%] px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                {mode === "current" ? "Expected return" : "Returned"}
              </TableHead>
              <TableHead className="w-[12%] px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Status
              </TableHead>
              <TableHead className="w-[8%] px-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((row) => (
              <TableRow
                key={row.id}
                className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30"
              >
                <TableCell className="px-4">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] font-semibold text-[#10201E]">
                      {row.asset.name}
                    </span>
                    <span className="text-[13px] text-[#667572]">
                      {row.asset.assetTag}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-4">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] font-medium text-[#10201E]">
                      {row.user?.name ?? row.department?.name ?? "—"}
                    </span>
                    <span className="truncate text-[12px] text-[#667572]">
                      {row.user?.email ?? "—"}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-4 text-[14px] text-[#667572]">
                  {formatDateTime(row.allocatedAt)}
                </TableCell>
                <TableCell className="px-4 text-[14px] text-[#667572]">
                  {mode === "current"
                    ? formatDateTime(row.expectedReturnDate)
                    : formatDateTime(row.returnedAt)}
                </TableCell>
                <TableCell className="px-4">
                  {mode === "current" ? (
                    row.isOverdue ? (
                      <StatusBadge value="OVERDUE" />
                    ) : (
                      <StatusBadge value="ALLOCATED" />
                    )
                  ) : (
                    <StatusBadge value="RETURNED" />
                  )}
                </TableCell>
                <TableCell className="px-4 text-right">
                  <Link
                    href={`/assets/${row.asset.id}`}
                    className="text-[12px] font-medium text-[#0B302A] underline-offset-2 hover:underline"
                  >
                    View
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        title="Team History"
        description="Assets currently held by your department members, and their full receive / return history."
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
            Past returns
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
    </div>
  );
}
