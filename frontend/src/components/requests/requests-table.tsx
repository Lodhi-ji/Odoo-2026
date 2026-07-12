/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RequestsTableProps {
  data: any[];
  onReview: (request: any) => void;
}

export function RequestsTable({ data, onReview }: RequestsTableProps) {
  
  if (data.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-[#10201E]/10 bg-white">
        <p className="font-[family-name:var(--font-inter)] text-[15px] font-bold text-[#10201E]">NO PENDING REQUESTS</p>
        <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572] mt-1">You're all caught up. There are currently no requests waiting for approval.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#10201E]/10 bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#10201E]/10 bg-[#f4f7f6]/50 hover:bg-[#f4f7f6]/50">
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Request</TableHead>
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Type</TableHead>
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Requested By</TableHead>
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Department</TableHead>
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Submitted</TableHead>
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Priority</TableHead>
            <TableHead className="h-11 px-5 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Status</TableHead>
            <TableHead className="h-11 px-5 text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((req) => (
            <TableRow 
              key={req.id} 
              onClick={() => onReview(req)}
              className="cursor-pointer border-b border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/50"
            >
              <TableCell className="px-5">
                <div className="flex flex-col gap-0.5">
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#10201E]">{req.id}</span>
                  <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#10201E]">{req.asset}</span>
                  <span className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">{req.assetId}</span>
                </div>
              </TableCell>
              
              <TableCell className="px-5">
                <span className={cn(
                  "inline-flex items-center font-[family-name:var(--font-jakarta)] text-[11px] font-bold uppercase tracking-wider",
                  req.type === "ALLOCATION" ? "text-[#0f766e]" :
                  req.type === "TRANSFER" ? "text-blue-600" :
                  req.type === "RETURN" ? "text-purple-600" :
                  req.type === "MAINTENANCE" ? "text-amber-600" :
                  "text-slate-600"
                )}>
                  {req.type}
                </span>
              </TableCell>
              
              <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                {req.requestedBy}
              </TableCell>
              
              <TableCell className="px-5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                {req.department}
              </TableCell>
              
              <TableCell className="px-5">
                <div className="flex flex-col gap-0.5">
                  <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">{req.submittedOn}</span>
                  <span className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">{req.submittedTime}</span>
                </div>
              </TableCell>
              
              <TableCell className="px-5">
                {req.priority === "HIGH" ? (
                  <span className="font-[family-name:var(--font-inter)] text-[12px] font-bold text-red-600 uppercase tracking-wide">High</span>
                ) : (
                  <span className="font-[family-name:var(--font-inter)] text-[12px] font-semibold text-[#667572] uppercase tracking-wide">Normal</span>
                )}
              </TableCell>

              <TableCell className="px-5">
                <span className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-1 font-[family-name:var(--font-inter)] text-[11px] font-bold tracking-wide uppercase",
                  req.status === "APPROVED" ? "bg-[#0f766e]/10 text-[#0f766e]" :
                  req.status === "PENDING" ? "bg-[#f59e0b]/10 text-[#f59e0b]" :
                  req.status === "REJECTED" ? "bg-[#ef4444]/10 text-[#ef4444]" :
                  "bg-[#10201E]/10 text-[#667572]"
                )}>
                  {req.status}
                </span>
              </TableCell>

              <TableCell className="px-5 text-right">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="h-8 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[12px] font-semibold text-[#10201E]"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReview(req);
                  }}
                >
                  {req.status === "PENDING" ? "Review" : "View"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
