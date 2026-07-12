"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Search, MoreHorizontal } from "lucide-react";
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
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

type Allocation = {
  id: string;
  allocatedAt: string;
  expectedReturnDate: string | null;
  isOverdue: boolean;
  asset: { id: string; assetTag: string; name: string; status: string };
  user?: { id: string; name: string; email: string } | null;
  department?: { id: string; name: string } | null;
};

type Transfer = {
  id: string;
  status: string;
  reason: string | null;
  createdAt: string;
  asset: { id: string; assetTag: string; name: string };
  fromUser?: { id: string; name: string } | null;
  toUser?: { id: string; name: string } | null;
};

type DashboardStats = {
  allocated: number;
  overdueReturns: number;
  pendingTransfers: number;
  upcomingReturns: number;
};

type AssetOption = { id: string; assetTag: string; name: string };
type Employee = {
  id: string;
  name: string;
  department?: { id: string; name: string } | null;
};

type ReturnRequest = {
  id: string;
  status: string;
  createdAt: string;
  asset: { id: string; assetTag: string; name: string };
  requestedBy: {
    id: string;
    name: string;
    department?: { id: string; name: string } | null;
  };
  allocation: {
    expectedReturnDate: string | null;
    isOverdue: boolean;
  };
};

export default function AllocationsPage() {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    allocated: 0,
    overdueReturns: 0,
    pendingTransfers: 0,
    upcomingReturns: 0,
  });
  const [availableAssets, setAvailableAssets] = useState<AssetOption[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    assetId: "",
    userId: "",
    expectedReturnDate: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [allocs, xfers, dash, assetsRes, emps, returns] = await Promise.all([
        api<Allocation[]>("/allocations?active=true"),
        api<Transfer[]>("/allocations/transfers"),
        api<DashboardStats>("/dashboard/stats"),
        api<{ items: AssetOption[] }>("/assets?status=AVAILABLE&page=1"),
        api<Employee[]>("/organization/employees?isActive=true"),
        api<ReturnRequest[]>("/allocations/return-requests"),
      ]);
      setAllocations(allocs);
      setTransfers(xfers);
      setStats({
        allocated: dash.allocated,
        overdueReturns: dash.overdueReturns,
        pendingTransfers: dash.pendingTransfers,
        upcomingReturns: dash.upcomingReturns,
      });
      setAvailableAssets(assetsRes.items ?? []);
      setEmployees(emps);
      setReturnRequests(returns.filter((r) => r.status === "REQUESTED"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load allocations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const kpiStats = [
    { label: "Active Allocations", value: stats.allocated },
    { label: "Overdue Returns", value: stats.overdueReturns },
    { label: "Pending Transfers", value: stats.pendingTransfers },
    { label: "Due This Week", value: stats.upcomingReturns },
  ];

  const filteredAllocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allocations;
    return allocations.filter(
      (a) =>
        a.asset.name.toLowerCase().includes(q) ||
        a.asset.assetTag.toLowerCase().includes(q) ||
        (a.user?.name ?? a.department?.name ?? "").toLowerCase().includes(q),
    );
  }, [allocations, search]);

  const selectedEmployee = employees.find((e) => e.id === form.userId);

  const submitAllocate = async () => {
    if (!form.assetId || !form.userId) {
      toast.error("Select an asset and employee");
      return;
    }
    setSaving(true);
    try {
      await api("/allocations", {
        method: "POST",
        body: JSON.stringify({
          assetId: form.assetId,
          holderType: "EMPLOYEE",
          userId: form.userId,
          ...(form.expectedReturnDate
            ? { expectedReturnDate: form.expectedReturnDate }
            : {}),
        }),
      });
      toast.success("Asset allocated");
      setSheetOpen(false);
      setForm({ assetId: "", userId: "", expectedReturnDate: "" });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Allocation failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Allocations"
          description="Manage asset assignments, transfers, returns, and allocation conflicts."
        />

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
            <ArrowRightLeft className="size-4" /> Allocate Asset
          </SheetTrigger>
          <SheetContent className="flex flex-col sm:max-w-md w-full gap-0 p-0 border-l border-[#10201E]/10" side="right">
            <SheetHeader className="px-6 py-5 border-b border-[#10201E]/10 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">Allocate Asset</SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                Assign an available asset to an employee or department.
              </SheetDescription>
            </SheetHeader>
            
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                
                <div className="flex flex-col gap-2">
                  <Label htmlFor="asset" className="font-[family-name:var(--font-inter)] text-[13px]">Asset *</Label>
                  <select
                    id="asset"
                    value={form.assetId}
                    onChange={(e) => setForm((f) => ({ ...f, assetId: e.target.value }))}
                    className="font-[family-name:var(--font-inter)] h-10 rounded-md border border-[#10201E]/10 bg-white px-3 text-[13px]"
                  >
                    <option value="">Select available asset</option>
                    {availableAssets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.assetTag})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="employee" className="font-[family-name:var(--font-inter)] text-[13px]">Allocate To *</Label>
                  <select
                    id="employee"
                    value={form.userId}
                    onChange={(e) => setForm((f) => ({ ...f, userId: e.target.value }))}
                    className="font-[family-name:var(--font-inter)] h-10 rounded-md border border-[#10201E]/10 bg-white px-3 text-[13px]"
                  >
                    <option value="">Select employee</option>
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="department" className="font-[family-name:var(--font-inter)] text-[13px]">Department</Label>
                  <Input
                    id="department"
                    disabled
                    value={selectedEmployee?.department?.name ?? "—"}
                    className="font-[family-name:var(--font-inter)] h-10 bg-[#f4f7f6]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="alloc_date" className="font-[family-name:var(--font-inter)] text-[13px]">Allocation Date *</Label>
                    <Input
                      id="alloc_date"
                      disabled
                      value={formatDate(new Date())}
                      className="font-[family-name:var(--font-inter)] h-10 bg-[#f4f7f6]"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="return_date" className="font-[family-name:var(--font-inter)] text-[13px]">Expected Return</Label>
                    <Input
                      id="return_date"
                      type="date"
                      value={form.expectedReturnDate}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, expectedReturnDate: e.target.value }))
                      }
                      className="font-[family-name:var(--font-inter)] h-10 bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4 flex flex-row items-center justify-end gap-3 sm:flex-row sm:space-x-0">
              <Button
                variant="outline"
                onClick={() => setSheetOpen(false)}
                className="h-10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]"
              >
                Cancel
              </Button>
              <Button
                disabled={saving}
                onClick={submitAllocate}
                className="h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold"
              >
                {saving ? "Allocating…" : "Allocate Asset"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiStats.map((stat, i) => (
          <div key={i} className="flex flex-col justify-center rounded-[14px] border border-[#10201E]/10 bg-white p-4 shadow-none">
            <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667572]">
              {stat.label}
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-inter)] text-[28px] font-semibold tracking-tight text-[#10201E] leading-none">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <Tabs defaultValue="active" className="flex w-full flex-col">
          <TabsList className="flex h-12 w-full justify-start rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
            <TabsTrigger 
              value="active" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Active Allocations
            </TabsTrigger>
            <TabsTrigger 
              value="transfers" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Transfers
            </TabsTrigger>
            <TabsTrigger 
              value="returns" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Returns
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Active Allocations</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">View currently assigned assets, holders, return dates, and allocation status.</p>
            </div>
            
            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search allocations..."
                  className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]"
                />
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Holder</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Department</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Allocated On</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Expected Return</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAllocations.length > 0 ? (
                    filteredAllocations.map((a) => (
                      <TableRow key={a.id} className={`h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors ${a.isOverdue ? "bg-rose-50/30" : ""}`}>
                        <TableCell className="font-[family-name:var(--font-inter)]">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-semibold text-[#10201E]">{a.asset.name}</span>
                            <span className="mt-0.5 text-[13px] text-[#667572]">{a.asset.assetTag}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                          {a.user?.name ?? a.department?.name ?? "—"}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {a.department?.name ?? "—"}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {formatDate(a.allocatedAt)}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {formatDate(a.expectedReturnDate)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge value={a.isOverdue ? "OVERDUE" : "ACTIVE"} />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                              <DropdownMenuItem>View Allocation</DropdownMenuItem>
                              <DropdownMenuItem>View Asset</DropdownMenuItem>
                              <DropdownMenuItem>Transfer Asset</DropdownMenuItem>
                              <DropdownMenuItem>Mark as Returned</DropdownMenuItem>
                              <DropdownMenuItem>Extend Return Date</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-center">
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                            {loading ? "Loading…" : "No active allocations"}
                          </p>
                          <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Allocated assets will appear here.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="transfers" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Transfer Requests</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review and manage requests to transfer allocated assets between holders or departments.</p>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Current Holder</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Transfer To</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Requested On</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Reason</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transfers.length > 0 ? (
                    transfers.map((t) => (
                      <TableRow key={t.id} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                        <TableCell className="font-[family-name:var(--font-inter)]">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-semibold text-[#10201E]">{t.asset.name}</span>
                            <span className="mt-0.5 text-[13px] text-[#667572]">{t.asset.assetTag}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                          {t.fromUser?.name ?? "—"}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                          {t.toUser?.name ?? "—"}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {formatDate(t.createdAt)}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {t.reason ?? "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge value={t.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                              <DropdownMenuItem>View Request</DropdownMenuItem>
                              <DropdownMenuItem>Approve Transfer</DropdownMenuItem>
                              <DropdownMenuItem>Reject Transfer</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">Cancel Request</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-center">
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No transfer requests</p>
                          <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">New asset transfer requests will appear here.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="returns" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Asset Returns</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Process asset returns and restore assets to availability.</p>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Holder</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Return Requested</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Expected Return</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {returnRequests.length > 0 ? (
                    returnRequests.map((r) => (
                      <TableRow key={r.id} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                        <TableCell className="font-[family-name:var(--font-inter)]">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-semibold text-[#10201E]">{r.asset.name}</span>
                            <span className="mt-0.5 text-[13px] text-[#667572]">{r.asset.assetTag}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                          {r.requestedBy.name}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {formatDate(r.createdAt)}
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                          {formatDate(r.allocation.expectedReturnDate)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge value={r.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                              <DropdownMenuItem>View Request</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-center">
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No return requests</p>
                          <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Assets awaiting return processing will appear here.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
