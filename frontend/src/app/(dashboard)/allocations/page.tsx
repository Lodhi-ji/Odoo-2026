"use client";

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
import { mockAllocations, mockTransfers, mockAssets, mockKpis, mockEmployees } from "@/lib/mock-data";

export default function AllocationsPage() {
  const stats = [
    { label: "Active Allocations", value: mockKpis.allocated },
    { label: "Overdue Returns", value: mockKpis.overdueReturns },
    { label: "Pending Transfers", value: mockKpis.pendingTransfers },
    { label: "Due This Week", value: mockKpis.upcomingReturns },
  ];

  const enrichedAllocations = mockAllocations.map(a => {
    const asset = mockAssets.find(ma => ma.tag === a.tag);
    const employee = mockEmployees.find(e => e.name === a.holder);
    return {
      ...a,
      assetName: asset?.name || "Unknown Asset",
      department: employee?.dept || "Unknown"
    };
  });

  const enrichedTransfers = mockTransfers.map(t => {
    const asset = mockAssets.find(ma => ma.tag === t.tag);
    return {
      ...t,
      assetName: asset?.name || "Unknown Asset",
      requestedOn: "12 Jul 2026",
      reason: "Project reassignment"
    };
  });

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Allocations"
          description="Manage asset assignments, transfers, returns, and allocation conflicts."
        />

        <Sheet>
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
                  <div className="relative">
                    <Input id="asset" placeholder="Select available asset" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="employee" className="font-[family-name:var(--font-inter)] text-[13px]">Allocate To *</Label>
                  <div className="relative">
                    <Input id="employee" placeholder="Select employee" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="department" className="font-[family-name:var(--font-inter)] text-[13px]">Department</Label>
                  <div className="relative">
                    <Input id="department" placeholder="Engineering" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="alloc_date" className="font-[family-name:var(--font-inter)] text-[13px]">Allocation Date *</Label>
                    <Input id="alloc_date" placeholder="12 Jul 2026" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="return_date" className="font-[family-name:var(--font-inter)] text-[13px]">Expected Return</Label>
                    <Input id="return_date" placeholder="24 Jul 2026" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="notes" className="font-[family-name:var(--font-inter)] text-[13px]">Notes</Label>
                  <Input id="notes" placeholder="Optional notes..." className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>

              </div>
            </div>

            <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4 flex flex-row items-center justify-end gap-3 sm:flex-row sm:space-x-0">
              <Button variant="outline" className="h-10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]">
                Cancel
              </Button>
              <Button className="h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">
                Allocate Asset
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
              {stat.value}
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

          {/* ACTIVE ALLOCATIONS TAB */}
          <TabsContent value="active" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Active Allocations</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">View currently assigned assets, holders, return dates, and allocation status.</p>
            </div>
            
            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input placeholder="Search allocations..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Department <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Status <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Return Date <span className="text-[10px]">▼</span>
                </Button>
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
                  {enrichedAllocations.length > 0 ? (
                    enrichedAllocations.map((a) => (
                      <TableRow key={a.tag} className={`h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors ${a.overdue ? "bg-rose-50/30" : ""}`}>
                        <TableCell className="font-[family-name:var(--font-inter)]">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-semibold text-[#10201E]">{a.assetName}</span>
                            <span className="mt-0.5 text-[13px] text-[#667572]">{a.tag}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.holder}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{a.department}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{a.allocated}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{a.due}</TableCell>
                        <TableCell>
                          <StatusBadge value={a.overdue ? "OVERDUE" : "ACTIVE"} />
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
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No active allocations</p>
                          <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Allocated assets will appear here.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* TRANSFERS TAB */}
          <TabsContent value="transfers" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Transfer Requests</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review and manage requests to transfer allocated assets between holders or departments.</p>
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input placeholder="Search transfers..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Status <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Department <span className="text-[10px]">▼</span>
                </Button>
              </div>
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
                  {enrichedTransfers.length > 0 ? (
                    enrichedTransfers.map((t) => (
                      <TableRow key={t.tag} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                        <TableCell className="font-[family-name:var(--font-inter)]">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-semibold text-[#10201E]">{t.assetName}</span>
                            <span className="mt-0.5 text-[13px] text-[#667572]">{t.tag}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{t.from}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{t.to}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{t.requestedOn}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{t.reason}</TableCell>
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

          {/* RETURNS TAB */}
          <TabsContent value="returns" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Asset Returns</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Process asset returns and restore assets to availability.</p>
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input placeholder="Search returns..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Status <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Condition <span className="text-[10px]">▼</span>
                </Button>
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Holder</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Return Requested</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Expected Return</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Condition</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-center">
                        <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No return requests</p>
                        <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Assets awaiting return processing will appear here.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
