"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, MoreHorizontal, FilePlus2, Check, AlertTriangle, X, ShieldAlert } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

type AuditCycle = {
  id: string;
  title: string;
  status: string;
  location: string | null;
  startDate: string;
  endDate: string;
  department?: { id: string; name: string } | null;
  createdBy?: { id: string; name: string } | null;
  _count?: { lines: number; auditors: number };
};

type AuditLine = {
  id: string;
  result: "VERIFIED" | "MISSING" | "DAMAGED" | null;
  notes: string | null;
  asset: {
    id: string;
    assetTag: string;
    name: string;
    location: string | null;
    status: string;
  };
  markedBy?: { id: string; name: string } | null;
};

type AuditDetail = {
  cycle: AuditCycle;
  lines: AuditLine[];
};

function lineStatus(result: AuditLine["result"]) {
  if (!result) return "NOT VERIFIED";
  return result;
}

export default function AuditsPage() {
  const [cycles, setCycles] = useState<AuditCycle[]>([]);
  const [detail, setDetail] = useState<AuditDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCycleId, setActiveCycleId] = useState<string | null>(null);

  const loadCycles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api<AuditCycle[]>("/audits");
      setCycles(list);
      const open = list.find((c) => c.status === "OPEN") ?? list[0] ?? null;
      setActiveCycleId(open?.id ?? null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load audits");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCycles();
  }, [loadCycles]);

  useEffect(() => {
    if (!activeCycleId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await api<AuditDetail>(`/audits/${activeCycleId}`);
        if (!cancelled) setDetail(data);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load audit detail");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeCycleId]);

  const lines = detail?.lines ?? [];
  const verified = lines.filter((l) => l.result === "VERIFIED").length;
  const discrepancies = lines.filter(
    (l) => l.result === "MISSING" || l.result === "DAMAGED",
  ).length;
  const remaining = lines.filter((l) => !l.result).length;
  const total = lines.length;
  const pct = total > 0 ? Math.round((verified / total) * 100) : 0;

  const activeCycles = cycles.filter((c) => c.status === "OPEN");
  const completedCycles = cycles.filter((c) => c.status === "CLOSED");

  const stats = [
    { label: "Active Cycles", value: activeCycles.length },
    { label: "Assets to Verify", value: total },
    { label: "Verified", value: verified },
    { label: "Discrepancies", value: discrepancies },
  ];

  const discrepancyLines = useMemo(
    () => lines.filter((l) => l.result === "MISSING" || l.result === "DAMAGED"),
    [lines],
  );

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Audits"
          description="Run verification cycles, track discrepancies, and maintain accurate asset records."
        />

        <Sheet>
          <SheetTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
            <FilePlus2 className="size-4" /> Create Audit Cycle
          </SheetTrigger>
          <SheetContent className="flex flex-col sm:max-w-md w-full gap-0 p-0 border-l border-[#10201E]/10" side="right">
            <SheetHeader className="px-6 py-5 border-b border-[#10201E]/10 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">Create Audit Cycle</SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                Define scope and initiate a physical asset verification cycle.
              </SheetDescription>
            </SheetHeader>
            
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="cycle" className="font-[family-name:var(--font-inter)] text-[13px]">Cycle Name *</Label>
                  <Input id="cycle" placeholder="e.g. Q3 Floor 2 Physical Count" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="department" className="font-[family-name:var(--font-inter)] text-[13px]">Department / Scope *</Label>
                  <Input id="department" placeholder="Engineering" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="location" className="font-[family-name:var(--font-inter)] text-[13px]">Location (Optional)</Label>
                  <Input id="location" placeholder="Floor 2" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="notes" className="font-[family-name:var(--font-inter)] text-[13px]">Notes</Label>
                  <Textarea id="notes" placeholder="Quarterly physical verification..." className="font-[family-name:var(--font-inter)] min-h-[100px] resize-none bg-white" />
                </div>
              </div>
            </div>

            <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4 flex flex-row items-center justify-end gap-3 sm:flex-row sm:space-x-0">
              <Button variant="outline" className="h-10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]">
                Cancel
              </Button>
              <Button className="h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">
                Create Cycle
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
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
              Active Audits
            </TabsTrigger>
            <TabsTrigger 
              value="completed" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Completed Audits
            </TabsTrigger>
            <TabsTrigger 
              value="discrepancies" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Discrepancies
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Active Audit Cycles</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Track ongoing verification cycles and review physical asset status.</p>
            </div>

            {activeCycles.length > 1 ? (
              <div className="mb-4 flex flex-wrap gap-2">
                {activeCycles.map((c) => (
                  <Button
                    key={c.id}
                    variant={c.id === activeCycleId ? "default" : "outline"}
                    onClick={() => setActiveCycleId(c.id)}
                    className="h-9 font-[family-name:var(--font-inter)] text-[13px]"
                  >
                    {c.title}
                  </Button>
                ))}
              </div>
            ) : null}
            
            {detail?.cycle ? (
              <div className="mb-10 rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-none flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex flex-col">
                    <h3 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">{detail.cycle.title}</h3>
                    <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {detail.cycle.department?.name ?? "All departments"} · Started {formatDate(detail.cycle.startDate)}
                    </p>
                  </div>
                  
                  <Dialog>
                    <DialogTrigger render={<Button variant="outline" className="h-10 shrink-0 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-red-600 border-red-600/20 hover:bg-red-50 hover:border-red-600/40" />}>
                      Close Audit Cycle
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden border-[#10201E]/10 rounded-2xl">
                      <DialogHeader className="px-6 py-5 border-b border-[#10201E]/10 bg-[#f4f7f6]/30 text-left">
                        <DialogTitle className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Close Audit Cycle?</DialogTitle>
                        <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572] mt-1">
                          Review the progress before finalizing this verification cycle.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="px-6 py-6 flex flex-col gap-4">
                        <div className="flex items-center gap-3">
                          <Check className="size-5 text-[#0B302A]" />
                          <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                            <strong>{verified} of {total}</strong> assets have been verified.
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <ShieldAlert className="size-5 text-[#667572]" />
                          <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                            <strong>{remaining}</strong> assets remain unverified.
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="size-5 text-amber-600" />
                          <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
                            <strong>{discrepancies}</strong> discrepancies were discovered.
                          </span>
                        </div>
                      </div>
                      <DialogFooter className="px-6 py-4 border-t border-[#10201E]/10">
                        <Button variant="outline" className="h-10 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10">Cancel</Button>
                        <Button className="h-10 bg-red-600 hover:bg-red-700 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">Close & Generate Report</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
                
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                      {verified} of {total} assets verified
                    </span>
                    <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">{pct}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f4f7f6]">
                    <div className="h-full bg-[#0B302A] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="grid grid-cols-3 gap-4 pt-2">
                    <div className="flex flex-col">
                      <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Verified</span>
                      <span className="mt-1 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">{verified}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Remaining</span>
                      <span className="mt-1 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">{remaining}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Discrepancies</span>
                      <span className="mt-1 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">{discrepancies}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-10 flex h-32 items-center justify-center rounded-2xl border border-[#10201E]/10 bg-white">
                <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                  {loading ? "Loading…" : "No active audit cycle."}
                </p>
              </div>
            )}

            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Audit Verification</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Verify each physical asset and record discrepancies discovered during inspection.</p>
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input placeholder="Search assets..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Expected Location</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Marked By</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Verification</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.length > 0 ? (
                    lines.map((a) => {
                      const vStatus = lineStatus(a.result);
                      return (
                        <TableRow key={a.id} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                          <TableCell className="font-[family-name:var(--font-inter)]">
                            <div className="flex flex-col">
                              <span className="text-[14px] font-semibold text-[#10201E]">{a.asset.name}</span>
                              <span className="mt-0.5 text-[13px] text-[#667572]">{a.asset.assetTag}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.asset.status}</TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.asset.location ?? "—"}</TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.markedBy?.name ?? "—"}</TableCell>
                          <TableCell>
                            <StatusBadge value={vStatus} />
                          </TableCell>
                          <TableCell className="text-right">
                            {vStatus === "NOT VERIFIED" ? (
                              <Dialog>
                                <DialogTrigger render={<Button className="h-8 bg-[#0B302A] text-white hover:bg-[#0B302A]/90 font-[family-name:var(--font-inter)] text-[12px] font-semibold px-4" />}>
                                  Verify Asset
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden border-[#10201E]/10 rounded-2xl">
                                  <DialogHeader className="px-6 py-5 border-b border-[#10201E]/10 bg-[#f4f7f6]/30 text-left">
                                    <DialogTitle className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Verify Asset</DialogTitle>
                                    <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572] mt-1">
                                      What is the current physical condition of this asset?
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <div className="px-6 py-4 border-b border-[#10201E]/10 bg-white">
                                    <div className="flex flex-col gap-1">
                                      <span className="font-[family-name:var(--font-inter)] text-[15px] font-semibold text-[#10201E]">{a.asset.name}</span>
                                      <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{a.asset.assetTag}</span>
                                    </div>
                                  </div>

                                  <div className="px-6 py-6 flex flex-col gap-3 bg-white">
                                    <label className="flex cursor-pointer items-start gap-4 rounded-xl border-2 border-[#0B302A] bg-[#f4f7f6]/50 p-4">
                                      <input type="radio" name={`verification-${a.id}`} className="mt-1 accent-[#0B302A]" defaultChecked />
                                      <div className="flex flex-col">
                                        <span className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                                          <Check className="size-4 text-[#0B302A]" /> FOUND & HEALTHY
                                        </span>
                                      </div>
                                    </label>
                                    <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-[#10201E]/10 bg-white p-4">
                                      <input type="radio" name={`verification-${a.id}`} className="mt-1 accent-[#0B302A]" />
                                      <div className="flex flex-col">
                                        <span className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                                          <AlertTriangle className="size-4 text-amber-600" /> DAMAGED
                                        </span>
                                      </div>
                                    </label>
                                    <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-[#10201E]/10 bg-white p-4">
                                      <input type="radio" name={`verification-${a.id}`} className="mt-1 accent-[#0B302A]" />
                                      <div className="flex flex-col">
                                        <span className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                                          <X className="size-4 text-red-600" /> MISSING
                                        </span>
                                      </div>
                                    </label>
                                  </div>

                                  <DialogFooter className="px-6 py-4 border-t border-[#10201E]/10 bg-[#f4f7f6]/30">
                                    <Button variant="outline" className="h-10 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10">Cancel</Button>
                                    <Button className="h-10 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">Confirm Verification</Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            ) : (
                              <DropdownMenu>
                                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                                  <span className="sr-only">Open menu</span>
                                  <MoreHorizontal className="size-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                                  <DropdownMenuItem>View Asset</DropdownMenuItem>
                                  <DropdownMenuItem>View Verification Details</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-sm text-[#667572]">
                        {loading ? "Loading…" : "No assets in this audit cycle."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="completed" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Completed Audit Cycles</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review completed verification cycles and historical discrepancy reports.</p>
            </div>
            {completedCycles.length === 0 ? (
              <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No completed audits yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedCycles.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCycleId(c.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#10201E]/10 bg-white p-4 text-left hover:bg-[#f4f7f6]/50"
                  >
                    <div>
                      <p className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">{c.title}</p>
                      <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                        {c.department?.name ?? "All"} · {formatDate(c.startDate)} – {formatDate(c.endDate)}
                      </p>
                    </div>
                    <StatusBadge value={c.status} />
                  </button>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="discrepancies" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Audit Discrepancies</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review missing, damaged, and incorrectly located assets discovered during verification.</p>
            </div>
            {discrepancyLines.length === 0 ? (
              <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No discrepancies found.</p>
              </div>
            ) : (
              <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table>
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50">
                      <TableHead>Asset</TableHead>
                      <TableHead>Result</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {discrepancyLines.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold">{l.asset.name}</span>
                            <span className="text-[13px] text-[#667572]">{l.asset.assetTag}</span>
                          </div>
                        </TableCell>
                        <TableCell><StatusBadge value={l.result!} /></TableCell>
                        <TableCell>{l.asset.location ?? "—"}</TableCell>
                        <TableCell>{l.notes ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
