"use client";

import { Search, MoreHorizontal, Wrench, UploadCloud } from "lucide-react";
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
import { mockAssets } from "@/lib/mock-data";

// Extended mock maintenance data for a comprehensive view
const extendedMaintenance = [
  { tag: "AF-0114", issue: "Battery overheating", priority: "HIGH", reportedBy: "Priya Shah", reportedOn: "10 Jul 2026", status: "IN PROGRESS" },
  { tag: "AF-0062", issue: "Display flickering", priority: "MEDIUM", reportedBy: "Raj Patel", reportedOn: "12 Jul 2026", status: "PENDING APPROVAL" },
  { tag: "AF-0201", issue: "Broken wheel", priority: "LOW", reportedBy: "Sana Iqbal", reportedOn: "11 Jul 2026", status: "COMPLETED" },
  { tag: "AF-0007", issue: "Lamp flickering", priority: "HIGH", reportedBy: "Diya Head", reportedOn: "08 Jul 2026", status: "IN PROGRESS" },
  { tag: "AF-0305", issue: "Engine fault light", priority: "CRITICAL", reportedBy: "Ops Desk", reportedOn: "09 Jul 2026", status: "PENDING APPROVAL" },
];

export default function MaintenancePage() {
  const stats = [
    { label: "Open Requests", value: 8 },
    { label: "Pending Approval", value: 2 },
    { label: "In Progress", value: 4 },
    { label: "Critical Issues", value: 1 },
  ];

  const enrichedMaintenance = extendedMaintenance.map(m => {
    const asset = mockAssets.find(ma => ma.tag === m.tag) || { name: "Unknown Asset", category: "Unknown" };
    // Hardcode some asset names for the new mock tags
    if (m.tag === "AF-0062") asset.name = "Dell Projector";
    if (m.tag === "AF-0201") asset.name = "Office Chair";
    if (m.tag === "AF-0305") asset.name = "Company Van";
    return { ...m, assetName: asset.name };
  });

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Maintenance"
          description="Track asset issues, manage repairs, and keep asset lifecycle status synchronized."
        />

        <Sheet>
          <SheetTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
            <Wrench className="size-4" /> Raise Maintenance Request
          </SheetTrigger>
          <SheetContent className="flex flex-col sm:max-w-md w-full gap-0 p-0 border-l border-[#10201E]/10" side="right">
            <SheetHeader className="px-6 py-5 border-b border-[#10201E]/10 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">Raise Request</SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                Report an issue and initiate the repair workflow.
              </SheetDescription>
            </SheetHeader>
            
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                
                <div className="flex flex-col gap-2">
                  <Label htmlFor="asset" className="font-[family-name:var(--font-inter)] text-[13px]">Asset *</Label>
                  <div className="relative">
                    <Input id="asset" placeholder="Select asset" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="priority" className="font-[family-name:var(--font-inter)] text-[13px]">Priority *</Label>
                  <div className="relative">
                    <Input id="priority" placeholder="Medium" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="issue" className="font-[family-name:var(--font-inter)] text-[13px]">Issue Description *</Label>
                  <Textarea id="issue" placeholder="Describe the problem..." className="font-[family-name:var(--font-inter)] min-h-[100px] resize-none bg-white" />
                </div>

                <div className="flex flex-col gap-2">
                  <Label className="font-[family-name:var(--font-inter)] text-[13px]">Attachment</Label>
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#10201E]/20 bg-[#f4f7f6]/30 p-6 text-center hover:bg-[#f4f7f6]/50 transition-colors cursor-pointer">
                    <div className="flex size-10 items-center justify-center rounded-full bg-white shadow-sm mb-3">
                      <UploadCloud className="size-5 text-[#667572]" />
                    </div>
                    <p className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Click to upload supporting file</p>
                    <p className="mt-1 font-[family-name:var(--font-inter)] text-[11px] text-[#667572]">PNG, JPG, PDF up to 5MB</p>
                  </div>
                </div>

              </div>
            </div>

            <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4 flex flex-row items-center justify-end gap-3 sm:flex-row sm:space-x-0">
              <Button variant="outline" className="h-10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]">
                Cancel
              </Button>
              <Button className="h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">
                Raise Request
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
        <Tabs defaultValue="all" className="flex w-full flex-col">
          <TabsList className="flex h-12 w-full justify-start rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
            <TabsTrigger 
              value="all" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              All Requests
            </TabsTrigger>
            <TabsTrigger 
              value="pending" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Pending Approval
            </TabsTrigger>
            <TabsTrigger 
              value="progress" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              In Progress
            </TabsTrigger>
            <TabsTrigger 
              value="completed" 
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Completed
            </TabsTrigger>
          </TabsList>

          {/* ALL REQUESTS TAB */}
          <TabsContent value="all" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Maintenance Requests</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review reported issues, repair progress, priorities, and asset maintenance status.</p>
            </div>
            
            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
              <div className="relative flex-1 max-w-[400px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                <Input placeholder="Search maintenance requests..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Priority <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Status <span className="text-[10px]">▼</span>
                </Button>
                <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Category <span className="text-[10px]">▼</span>
                </Button>
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Issue</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Priority</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Reported By</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Reported On</TableHead>
                    <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                    <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrichedMaintenance.length > 0 ? (
                    enrichedMaintenance.map((m) => (
                      <TableRow key={m.tag} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                        <TableCell className="font-[family-name:var(--font-inter)]">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-semibold text-[#10201E]">{m.assetName}</span>
                            <span className="mt-0.5 text-[13px] text-[#667572]">{m.tag}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E] max-w-[200px] truncate">{m.issue}</TableCell>
                        <TableCell>
                          <StatusBadge value={m.priority} />
                        </TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{m.reportedBy}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{m.reportedOn}</TableCell>
                        <TableCell>
                          <StatusBadge value={m.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Sheet>
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                                <DropdownMenuItem className="w-full p-0">
                                  <SheetTrigger className="flex h-full w-full cursor-pointer items-center justify-start px-2 py-1 text-left">
                                    View Request
                                  </SheetTrigger>
                                </DropdownMenuItem>
                                {m.status === "PENDING APPROVAL" && (
                                  <>
                                    <DropdownMenuItem>Approve Request</DropdownMenuItem>
                                    <DropdownMenuItem className="text-red-600">Reject Request</DropdownMenuItem>
                                  </>
                                )}
                                {m.status === "APPROVED" && <DropdownMenuItem>Start Maintenance</DropdownMenuItem>}
                                {m.status === "IN PROGRESS" && <DropdownMenuItem>Mark as Completed</DropdownMenuItem>}
                                <DropdownMenuItem>View Asset</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>

                            {/* View Request Details Drawer */}
                            <SheetContent className="flex flex-col sm:max-w-md w-full gap-0 p-0 border-l border-[#10201E]/10" side="right">
                              <SheetHeader className="px-6 py-5 border-b border-[#10201E]/10 text-left bg-[#f4f7f6]/30">
                                <div className="flex items-center justify-between">
                                  <StatusBadge value={m.status} />
                                  <StatusBadge value={m.priority} />
                                </div>
                                <SheetTitle className="mt-4 font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">{m.issue}</SheetTitle>
                                <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                                  {m.assetName} ({m.tag})
                                </SheetDescription>
                              </SheetHeader>
                              
                              <div className="flex-1 overflow-y-auto px-6 py-6">
                                <div className="flex flex-col gap-8">
                                  
                                  {/* Details */}
                                  <div className="grid grid-cols-2 gap-y-4">
                                    <div className="flex flex-col">
                                      <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572]">Reported By</span>
                                      <span className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{m.reportedBy}</span>
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572]">Reported On</span>
                                      <span className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{m.reportedOn}</span>
                                    </div>
                                  </div>

                                  <div className="flex flex-col">
                                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572] mb-2">Description</span>
                                    <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E] leading-relaxed">
                                      {m.issue} has been reported and requires attention. Please review the details and approve the maintenance workflow to restore service.
                                    </p>
                                  </div>

                                  {/* Activity Timeline */}
                                  <div className="flex flex-col">
                                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572] mb-4">Activity Timeline</span>
                                    
                                    <div className="relative pl-6 border-l border-[#10201E]/10 ml-2 space-y-6">
                                      <div className="relative">
                                        <div className="absolute -left-[29px] top-1 size-2 rounded-full bg-[#667572]" />
                                        <div className="flex flex-col">
                                          <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">Request Raised</span>
                                          <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{m.reportedBy}</span>
                                          <span className="font-[family-name:var(--font-inter)] text-[11px] text-[#667572] mt-1">{m.reportedOn} · 09:32</span>
                                        </div>
                                      </div>
                                      
                                      {m.status !== "PENDING APPROVAL" && (
                                        <div className="relative">
                                          <div className="absolute -left-[29px] top-1 size-2 rounded-full bg-[#667572]" />
                                          <div className="flex flex-col">
                                            <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">Request Approved</span>
                                            <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Asha Admin</span>
                                            <span className="font-[family-name:var(--font-inter)] text-[11px] text-[#667572] mt-1">11 Jul 2026 · 11:15</span>
                                          </div>
                                        </div>
                                      )}

                                      {m.status === "IN PROGRESS" && (
                                        <div className="relative">
                                          <div className="absolute -left-[31px] top-0.5 size-3 rounded-full border-2 border-[#0B302A] bg-white" />
                                          <div className="flex flex-col">
                                            <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">Maintenance Started</span>
                                            <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Mohan Manager</span>
                                            <span className="font-[family-name:var(--font-inter)] text-[11px] text-[#667572] mt-1">12 Jul 2026 · 08:45</span>
                                          </div>
                                        </div>
                                      )}

                                      {m.status !== "COMPLETED" && (
                                        <div className="relative">
                                          <div className="absolute -left-[29.5px] top-1 size-2 rounded-full border-2 border-[#10201E]/20 bg-transparent" />
                                          <div className="flex flex-col">
                                            <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#667572]">Completion Pending</span>
                                          </div>
                                        </div>
                                      )}

                                      {m.status === "COMPLETED" && (
                                        <div className="relative">
                                          <div className="absolute -left-[29px] top-1 size-2 rounded-full bg-[#10201E]" />
                                          <div className="flex flex-col">
                                            <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">Maintenance Completed</span>
                                            <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Mohan Manager</span>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                </div>
                              </div>

                              <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4">
                                <Button variant="outline" className="w-full h-10 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]">
                                  Close Details
                                </Button>
                              </SheetFooter>
                            </SheetContent>
                          </Sheet>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-center">
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No maintenance requests found.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          {/* Add empty state placeholders for the other tabs just to fulfill the spec structure */}
          <TabsContent value="pending" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Pending Approval</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review newly reported maintenance issues and decide the next action.</p>
            </div>
            <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">Filter state active. Requests awaiting approval will appear here.</p>
            </div>
          </TabsContent>

          <TabsContent value="progress" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Maintenance in Progress</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Track active repairs and restore assets to service when work is completed.</p>
            </div>
            <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">Filter state active. Active repairs will appear here.</p>
            </div>
          </TabsContent>

          <TabsContent value="completed" className="mt-8 outline-none">
            <div className="mb-6 flex flex-col gap-1">
              <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Completed Maintenance</h2>
              <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Review completed repairs and historical maintenance activity.</p>
            </div>
            <div className="flex items-center justify-center h-48 rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
              <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">Filter state active. Completed repairs will appear here.</p>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}
