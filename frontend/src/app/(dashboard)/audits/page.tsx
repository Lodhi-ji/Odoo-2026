/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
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
import { mockAssets } from "@/lib/mock-data";

// Extended mock assets data to reflect verification states
const verificationAssets = mockAssets.slice(0, 4).map((a, i) => {
  let status = "NOT VERIFIED";
  let holder = i === 1 ? "Mohan Manager" : "Priya Shah";
  
  if (i === 0) status = "VERIFIED";
  if (i === 2) {
    status = "MISSING";
    holder = "—";
  }
  if (i === 3) {
    status = "DAMAGED";
    holder = "—";
  }

  return { ...a, vStatus: status, vHolder: holder };
});

export default function AuditsPage() {
  const stats = [
    { label: "Active Cycles", value: 2 },
    { label: "Assets to Verify", value: 48 },
    { label: "Verified", value: 31 },
    { label: "Discrepancies", value: 4 },
  ];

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
                  <div className="relative">
                    <Input id="department" placeholder="Engineering" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="location" className="font-[family-name:var(--font-inter)] text-[13px]">Location (Optional)</Label>
                  <div className="relative">
                    <Input id="location" placeholder="Floor 2" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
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

          {/* ACTIVE AUDITS TAB */}
          <TabsContent value="active" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Active Audit Cycles</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Track ongoing verification cycles and review physical asset status.</p>
            </div>
            
            {/* Visual Progress Workspace */}
            <div className="mb-10 rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-none flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex flex-col">
                  <h3 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Q3 Floor 2 Physical Count</h3>
                  <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Engineering Department · Started 10 Jul 2026</p>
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
                        <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]"><strong>31 of 48</strong> assets have been verified.</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <ShieldAlert className="size-5 text-[#667572]" />
                        <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]"><strong>17</strong> assets remain unverified.</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="size-5 text-amber-600" />
                        <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]"><strong>4</strong> discrepancies were discovered.</span>
                      </div>
                      <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572] mt-2 leading-relaxed">
                        Closing this cycle will finalize verification results and generate the discrepancy summary report. You cannot reopen this cycle.
                      </p>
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
                  <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">31 of 48 assets verified</span>
                  <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">65%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f4f7f6]">
                  <div className="h-full bg-[#0B302A] w-[65%] rounded-full" />
                </div>
                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Verified</span>
                    <span className="mt-1 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">31</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Remaining</span>
                    <span className="mt-1 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">17</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Discrepancies</span>
                    <span className="mt-1 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">4</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Audit Verification</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Verify each physical asset and record discrepancies discovered during inspection.</p>
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input placeholder="Search assets..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Verification Status <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Category <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Location <span className="text-[10px]">▼</span>
                </Button>
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Category</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Expected Location</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Holder</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {verificationAssets.map((a) => (
                    <TableRow key={a.id} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                      <TableCell className="font-[family-name:var(--font-inter)]">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-semibold text-[#10201E]">{a.name}</span>
                          <span className="mt-0.5 text-[13px] text-[#667572]">{a.tag}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.category}</TableCell>
                      <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.location}</TableCell>
                      <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{a.vHolder}</TableCell>
                      <TableCell>
                        <StatusBadge value={a.vStatus} />
                      </TableCell>
                      <TableCell className="text-right">
                        {a.vStatus === "NOT VERIFIED" ? (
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
                                  <span className="font-[family-name:var(--font-inter)] text-[15px] font-semibold text-[#10201E]">{a.name}</span>
                                  <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{a.tag}</span>
                                </div>
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                  <div className="flex flex-col">
                                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase text-[#667572]">Location</span>
                                    <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">{a.location}</span>
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase text-[#667572]">Expected Holder</span>
                                    <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">{a.vHolder}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="px-6 py-6 flex flex-col gap-3 bg-white">
                                <label className="flex cursor-pointer items-start gap-4 rounded-xl border-2 border-[#0B302A] bg-[#f4f7f6]/50 p-4 transition-colors">
                                  <input type="radio" name="verification" className="mt-1 accent-[#0B302A]" defaultChecked />
                                  <div className="flex flex-col">
                                    <span className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                                      <Check className="size-4 text-[#0B302A]" /> FOUND & HEALTHY
                                    </span>
                                    <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Asset verified and in expected location</span>
                                  </div>
                                </label>

                                <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-[#10201E]/10 bg-white p-4 transition-colors hover:bg-[#f4f7f6]/30">
                                  <input type="radio" name="verification" className="mt-1 accent-[#0B302A]" />
                                  <div className="flex flex-col">
                                    <span className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                                      <AlertTriangle className="size-4 text-amber-600" /> DAMAGED
                                    </span>
                                    <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Asset located but requires maintenance</span>
                                  </div>
                                </label>

                                <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-[#10201E]/10 bg-white p-4 transition-colors hover:bg-[#f4f7f6]/30">
                                  <input type="radio" name="verification" className="mt-1 accent-[#0B302A]" />
                                  <div className="flex flex-col">
                                    <span className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                                      <X className="size-4 text-red-600" /> MISSING
                                    </span>
                                    <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Asset not located at expected area</span>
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
                              {a.vStatus !== "VERIFIED" && (
                                <DropdownMenuItem>View Discrepancy</DropdownMenuItem>
                              )}
                              <DropdownMenuItem>View Audit History</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="completed" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Completed Audit Cycles</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review completed verification cycles and historical discrepancy reports.</p>
            </div>
            <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">Filter state active. Completed audits will appear here.</p>
            </div>
          </TabsContent>

          <TabsContent value="discrepancies" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Audit Discrepancies</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review missing, damaged, and incorrectly located assets discovered during verification.</p>
            </div>
            <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">Filter state active. Missing or damaged assets will appear here.</p>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}
