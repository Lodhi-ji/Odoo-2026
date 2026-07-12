"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, MoreHorizontal, Wrench } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

type MaintenanceRow = {
  id: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
  asset: { id: string; assetTag: string; name: string; status: string };
  raisedBy: { id: string; name: string; email: string };
};

type HeldAsset = {
  id: string;
  asset: { id: string; assetTag: string; name: string };
};

function displayStatus(status: string) {
  return status.replace(/_/g, " ");
}

export default function MaintenancePage() {
  const { user } = useAuth();
  const isEmployee = user?.role === "EMPLOYEE";
  const canManage =
    user?.role === "ADMIN" || user?.role === "ASSET_MANAGER";

  const [rows, setRows] = useState<MaintenanceRow[]>([]);
  const [heldAssets, setHeldAssets] = useState<HeldAsset[]>([]);
  const [allAssets, setAllAssets] = useState<
    Array<{ id: string; assetTag: string; name: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    assetId: "",
    priority: "MEDIUM",
    description: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<MaintenanceRow[]>("/maintenance");
      setRows(data);
      if (isEmployee) {
        const allocations = await api<HeldAsset[]>("/allocations?active=true");
        setHeldAssets(allocations);
      } else if (canManage) {
        const assetsRes = await api<{
          items: Array<{ id: string; assetTag: string; name: string }>;
        }>("/assets?page=1&pageSize=100");
        setAllAssets(assetsRes.items);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load maintenance");
    } finally {
      setLoading(false);
    }
  }, [isEmployee, canManage]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const open = rows.filter((r) =>
      ["PENDING", "APPROVED", "TECHNICIAN_ASSIGNED", "IN_PROGRESS"].includes(
        r.status,
      ),
    ).length;
    const pending = rows.filter((r) => r.status === "PENDING").length;
    const inProgress = rows.filter((r) =>
      ["IN_PROGRESS", "TECHNICIAN_ASSIGNED", "APPROVED"].includes(r.status),
    ).length;
    const critical = rows.filter(
      (r) =>
        r.priority === "CRITICAL" &&
        r.status !== "RESOLVED" &&
        r.status !== "REJECTED",
    ).length;
    return [
      { label: "Open Requests", value: open },
      { label: "Pending Approval", value: pending },
      { label: "In Progress", value: inProgress },
      { label: "Critical Issues", value: critical },
    ];
  }, [rows]);

  const filtered = useMemo(() => {
    if (tab === "pending") return rows.filter((r) => r.status === "PENDING");
    if (tab === "progress")
      return rows.filter((r) =>
        ["IN_PROGRESS", "TECHNICIAN_ASSIGNED", "APPROVED"].includes(r.status),
      );
    if (tab === "completed")
      return rows.filter((r) => r.status === "RESOLVED");
    return rows;
  }, [rows, tab]);

  async function raiseRequest() {
    if (!form.assetId || !form.description.trim()) {
      toast.error("Asset and description are required");
      return;
    }
    setSaving(true);
    try {
      await api("/maintenance", {
        method: "POST",
        body: JSON.stringify({
          assetId: form.assetId,
          description: form.description.trim(),
          priority: form.priority,
        }),
      });
      toast.success("Maintenance request raised");
      setForm({ assetId: "", priority: "MEDIUM", description: "" });
      setSheetOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to raise request");
    } finally {
      setSaving(false);
    }
  }

  async function runAction(
    id: string,
    action: "approve" | "reject" | "resolve" | "start",
  ) {
    setActingId(id);
    try {
      await api(`/maintenance/${id}/${action}`, { method: "POST", body: "{}" });
      const labels = {
        approve: "Maintenance approved",
        reject: "Maintenance rejected",
        resolve: "Marked as done",
        start: "Maintenance started",
      } as const;
      toast.success(labels[action]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setActingId(null);
    }
  }

  const isOpen = (status: string) =>
    !["RESOLVED", "REJECTED"].includes(status);

  const renderTable = (list: MaintenanceRow[]) => (
    <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
      <Table className="w-full">
        <TableHeader>
          <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
              Asset
            </TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
              Issue
            </TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
              Priority
            </TableHead>
            {!isEmployee ? (
              <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Reported By
              </TableHead>
            ) : null}
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
              Reported On
            </TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
              Status
            </TableHead>
            <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.length > 0 ? (
            list.map((m) => (
              <TableRow
                key={m.id}
                className="h-16 border-b border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
              >
                <TableCell className="font-[family-name:var(--font-inter)]">
                  <div className="flex flex-col">
                    <span className="text-[14px] font-semibold text-[#10201E]">
                      {m.asset.name}
                    </span>
                    <span className="mt-0.5 text-[13px] text-[#667572]">
                      {m.asset.assetTag}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                  {m.description}
                </TableCell>
                <TableCell>
                  <StatusBadge value={m.priority} />
                </TableCell>
                {!isEmployee ? (
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                    {m.raisedBy.name}
                  </TableCell>
                ) : null}
                <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                  {formatDate(m.createdAt)}
                </TableCell>
                <TableCell>
                  <StatusBadge value={displayStatus(m.status)} />
                </TableCell>
                <TableCell className="text-right">
                  {canManage && isOpen(m.status) ? (
                    <div className="flex items-center justify-end gap-2">
                      {m.status === "PENDING" ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actingId === m.id}
                            onClick={() => void runAction(m.id, "approve")}
                            className="h-8 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[12px]"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actingId === m.id}
                            onClick={() => void runAction(m.id, "reject")}
                            className="h-8 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[12px] text-red-600"
                          >
                            Reject
                          </Button>
                        </>
                      ) : null}
                      {(m.status === "APPROVED" ||
                        m.status === "TECHNICIAN_ASSIGNED") && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actingId === m.id}
                          onClick={() => void runAction(m.id, "start")}
                          className="h-8 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[12px]"
                        >
                          Start
                        </Button>
                      )}
                      <Button
                        size="sm"
                        disabled={actingId === m.id}
                        onClick={() => void runAction(m.id, "resolve")}
                        className="h-8 bg-[#061614] font-[family-name:var(--font-inter)] text-[12px] text-white hover:bg-[#061614]/90"
                      >
                        {actingId === m.id ? "…" : "Mark as done"}
                      </Button>
                    </div>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-[#667572]"
                          />
                        }
                      >
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="font-[family-name:var(--font-inter)]"
                      >
                        <DropdownMenuItem disabled>
                          {m.status === "RESOLVED"
                            ? "Completed"
                            : m.status === "REJECTED"
                              ? "Rejected"
                              : "No actions"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={isEmployee ? 6 : 7}
                className="h-24 text-center"
              >
                <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                  {loading ? "Loading…" : "No maintenance requests found."}
                </p>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Maintenance"
          description={
            isEmployee
              ? "Raise repair requests for assets currently allocated to you."
              : canManage
                ? "Approve requests and mark maintenance as done to return assets to service."
                : "Track asset issues, manage repairs, and keep asset lifecycle status synchronized."
          }
        />

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger
            render={
              <Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />
            }
          >
            <Wrench className="size-4" /> Raise Maintenance Request
          </SheetTrigger>
          <SheetContent
            className="flex w-full flex-col gap-0 border-l border-[#10201E]/10 p-0 sm:max-w-md"
            side="right"
          >
            <SheetHeader className="border-b border-[#10201E]/10 px-6 py-5 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">
                Raise Request
              </SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                {isEmployee
                  ? "You can only report issues on assets you currently hold."
                  : "Report an issue and initiate the repair workflow."}
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                    Asset *
                  </Label>
                  {isEmployee ? (
                    <select
                      value={form.assetId}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, assetId: e.target.value }))
                      }
                      className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                    >
                      <option value="">Select your asset</option>
                      {heldAssets.map((a) => (
                        <option key={a.asset.id} value={a.asset.id}>
                          {a.asset.name} ({a.asset.assetTag})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      value={form.assetId}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, assetId: e.target.value }))
                      }
                      className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                    >
                      <option value="">Select asset</option>
                      {allAssets.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.assetTag})
                        </option>
                      ))}
                    </select>
                  )}
                  {isEmployee && heldAssets.length === 0 ? (
                    <p className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
                      You have no active assets. Request one first.
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                    Priority *
                  </Label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, priority: e.target.value }))
                    }
                    className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                    Issue Description *
                  </Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Describe the problem…"
                    className="min-h-[100px] resize-none bg-white font-[family-name:var(--font-inter)]"
                  />
                </div>
              </div>
            </div>

            <SheetFooter className="flex flex-row items-center justify-end gap-3 border-t border-[#10201E]/10 px-6 py-4 sm:flex-row sm:space-x-0">
              <Button
                variant="outline"
                onClick={() => setSheetOpen(false)}
                className="h-10 border-[#10201E]/10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]"
              >
                Cancel
              </Button>
              <Button
                disabled={saving}
                onClick={() => void raiseRequest()}
                className="h-10 bg-[#061614] px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90"
              >
                {saving ? "Submitting…" : "Raise Request"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="flex flex-col justify-center rounded-[14px] border border-[#10201E]/10 bg-white p-4 shadow-none"
          >
            <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.08em] text-[#667572] uppercase">
              {stat.label}
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-inter)] text-[28px] font-semibold leading-none tracking-tight text-[#10201E]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <div className="relative max-w-[320px] flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            placeholder="Search…"
            className="h-11 border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)]"
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-6">
        <TabsList className="mb-4 bg-transparent">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="progress">In Progress</TabsTrigger>
          <TabsTrigger value="completed">Resolved</TabsTrigger>
        </TabsList>
        <TabsContent value={tab}>{renderTable(filtered)}</TabsContent>
      </Tabs>
    </div>
  );
}
