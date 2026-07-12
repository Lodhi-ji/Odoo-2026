/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  MoreVertical, 
  FileEdit,
  Eye,
  Ban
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
import { cn } from "@/lib/utils";
import { ReturnDetailsDrawer } from "./return-details-drawer";

const MOCK_REQUESTS = [
  { id: "RET-2026-001", asset: "MacBook Pro 14\"", requestedBy: "Priya Shah", department: "Engineering", expectedReturn: "24 Jul 2026", submittedOn: "22 Jul 2026", priority: "Normal", status: "Pending" },
  { id: "RET-2026-002", asset: "Projector A1", requestedBy: "Arjun Kumar", department: "Facilities", expectedReturn: "12 Aug 2026", submittedOn: "21 Jul 2026", priority: "Urgent", status: "Approved" },
  { id: "RET-2026-003", asset: "Innova Crysta", requestedBy: "Neha Gupta", department: "Operations", expectedReturn: "01 Sep 2026", submittedOn: "20 Jul 2026", priority: "Normal", status: "Overdue" },
];

export function ReturnRequestsTab() {
  const [selectedRequest, setSelectedRequest] = useState<Record<string, any> | null>(null);

  return (
    <div className="flex flex-col gap-8">
      {/* Top Section: Form and Live Summary */}
      <div className="flex flex-col gap-6 lg:flex-row">
        
        {/* Left: Request Form */}
        <div className="flex flex-col rounded-xl border border-[#10201E]/10 bg-white shadow-sm lg:w-2/3">
          <div className="border-b border-[#10201E]/10 px-6 py-5">
            <h2 className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Create Return Request</h2>
            <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Submit a request to return an allocated asset.</p>
          </div>
          
          <div className="flex flex-col gap-6 p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Asset</label>
                <select className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]">
                  <option>Select asset to return...</option>
                  <option value="1">MacBook Pro 14&quot; (AF-0114)</option>
                  <option value="2">Projector A1 (AF-0092)</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Allocated To</label>
                <Input disabled value="Priya Shah" className="bg-[#f4f7f6]" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Return Reason</label>
                <select className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]">
                  <option>Completed Work</option>
                  <option>Replacement Issued</option>
                  <option>Transfer</option>
                  <option>No Longer Needed</option>
                  <option>Damaged</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Condition</label>
                <select className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]">
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Minor Damage</option>
                  <option>Needs Repair</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Priority</label>
                <select className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]">
                  <option>Normal</option>
                  <option>Urgent</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Actual Return Date</label>
                <Input type="date" className="h-10 border-[#10201E]/10" />
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Remarks</label>
              <textarea 
                className="h-24 w-full rounded-md border border-[#10201E]/10 p-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]" 
                placeholder="Add any additional details about the return..."
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Attachments</label>
              <div className="flex h-20 w-full items-center justify-center rounded-md border-2 border-dashed border-[#10201E]/20 bg-[#f4f7f6]/50">
                <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572]">Click to upload images</span>
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <Button className="h-10 bg-[#0B302A] px-6 font-[family-name:var(--font-inter)] font-semibold text-white hover:bg-[#0B302A]/90">
                Submit Return Request
              </Button>
            </div>
          </div>
        </div>
        
        {/* Right: Live Asset Summary */}
        <div className="flex h-fit flex-col rounded-xl border border-[#10201E]/10 bg-white shadow-sm lg:w-1/3">
          <div className="border-b border-[#10201E]/10 px-6 py-5">
            <h2 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Asset Summary</h2>
          </div>
          <div className="flex flex-col gap-5 p-6">
            <div className="flex flex-col gap-1">
              <span className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">MacBook Pro 14&quot;</span>
              <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Laptop AF-0114</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Allocated To</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">Priya Shah</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Department</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">Engineering</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Allocation Date</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">12 Jun 2026</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Expected Return</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">24 Jul 2026</span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <span className="rounded-full bg-[#0f766e]/10 px-3 py-1 font-[family-name:var(--font-inter)] text-[12px] font-semibold text-[#0f766e]">Allocated</span>
              <span className="rounded-full bg-[#14b8a6]/10 px-3 py-1 font-[family-name:var(--font-inter)] text-[12px] font-semibold text-[#14b8a6]">Healthy</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom: Requests Table */}
      <div className="flex flex-col rounded-xl border border-[#10201E]/10 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#10201E]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Return Requests</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
              <Input 
                placeholder="Search requests..." 
                className="h-9 w-[200px] border-[#10201E]/10 pl-9 font-[family-name:var(--font-inter)] text-[13px]"
              />
            </div>
            <Button variant="outline" className="h-9 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Status ▼</Button>
            <Button variant="outline" className="h-9 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">Department ▼</Button>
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
            {MOCK_REQUESTS.map((req) => (
              <TableRow 
                key={req.id} 
                className="cursor-pointer border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
                onClick={() => setSelectedRequest(req)}
              >
                <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">{req.id}</TableCell>
                <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{req.asset}</TableCell>
                <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{req.requestedBy}</TableCell>
                <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{req.department}</TableCell>
                <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{req.expectedReturn}</TableCell>
                <TableCell className="px-5">
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 font-[family-name:var(--font-inter)] text-[11px] font-semibold",
                    req.status === "Approved" ? "bg-[#0f766e]/10 text-[#0f766e]" :
                    req.status === "Pending" ? "bg-[#f59e0b]/10 text-[#f59e0b]" :
                    "bg-[#ef4444]/10 text-[#ef4444]"
                  )}>
                    {req.status}
                  </span>
                </TableCell>
                <TableCell className="px-5 text-right" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    {/* @ts-expect-error - asChild type mismatch in this version */}
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="size-8 p-0 hover:bg-[#10201E]/5">
                        <MoreVertical className="size-4 text-[#667572]" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem className="font-[family-name:var(--font-inter)] text-[13px]" onClick={() => setSelectedRequest(req)}>
                        <Eye className="mr-2 size-4 text-[#667572]" /> View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem className="font-[family-name:var(--font-inter)] text-[13px]">
                        <FileEdit className="mr-2 size-4 text-[#667572]" /> Edit Request
                      </DropdownMenuItem>
                      <DropdownMenuItem className="font-[family-name:var(--font-inter)] text-[13px] text-red-600 focus:text-red-600">
                        <Ban className="mr-2 size-4" /> Cancel Request
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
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
