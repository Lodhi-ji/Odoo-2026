/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ApproveDialog, RejectDialog } from "./approval-dialogs";
import { CheckCircle2, Clock, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RequestDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: any;
  onStatusChange: (id: string, newStatus: string) => void | Promise<void>;
}

export function RequestReviewDrawer({ open, onOpenChange, request, onStatusChange }: RequestDrawerProps) {
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  if (!request) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col overflow-y-hidden sm:max-w-[560px] bg-[#fbfdfc] border-l-[#10201e]/10 p-0 shadow-2xl">
        
        {/* DRAWER HEADER */}
        <div className="flex flex-col border-b border-[#10201e]/10 bg-white px-6 py-5 shrink-0">
          <SheetHeader className="text-left space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#667572]">
                {request.id}
              </span>
              <span className={cn(
                "rounded-full px-2.5 py-1 font-[family-name:var(--font-inter)] text-[11px] font-bold tracking-wide uppercase",
                request.status === "APPROVED" ? "bg-[#0f766e]/10 text-[#0f766e]" :
                request.status === "PENDING" ? "bg-[#f59e0b]/10 text-[#f59e0b]" :
                request.status === "REJECTED" ? "bg-[#ef4444]/10 text-[#ef4444]" :
                "bg-[#10201E]/10 text-[#667572]"
              )}>
                {request.status}
              </span>
            </div>
            <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-bold text-[#10201E] pt-1">
              {request.type} REQUEST
            </SheetTitle>
            <div className="pt-2 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572]">
              Submitted on {request.submittedOn} · {request.submittedTime}
            </div>
          </SheetHeader>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8">
          
          {/* REQUESTED BY */}
          <div className="flex flex-col gap-3">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">Requested By</h3>
            <div className="flex items-center gap-4 rounded-xl border border-[#10201E]/10 bg-white p-4">
              <div className="flex size-10 items-center justify-center rounded-full bg-[#0B302A] font-[family-name:var(--font-inter)] text-[14px] font-bold text-white">
                {request.requestedBy.split(" ").map((n: string) => n[0]).join("")}
              </div>
              <div className="flex flex-col">
                <span className="font-[family-name:var(--font-inter)] text-[15px] font-bold text-[#10201E]">{request.requestedBy}</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572]">{request.department} · Employee</span>
              </div>
            </div>
          </div>

          {/* DYNAMIC DETAILS */}
          <div className="flex flex-col gap-3">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">Request Details</h3>
            
            <div className="flex flex-col gap-4 rounded-xl border border-[#10201E]/10 bg-white p-5">
              {request.type === "RETURN" && (
                <>
                  <DetailRow label="Asset" value={`${request.asset} (${request.assetId})`} />
                  <DetailRow label="Return Reason" value="Project Completed" />
                  <DetailRow label="Reported Condition" value="Good" />
                  <DetailRow label="Requested Handover" value="18 Jul 2026" />
                  <DetailRow label="Notes" value='"Project laptop is no longer required."' block />
                </>
              )}
              
              {request.type === "MAINTENANCE" && (
                <>
                  <DetailRow label="Asset" value={`${request.asset} (${request.assetId})`} />
                  <DetailRow label="Issue" value='"Display flickering intermittently."' />
                  <DetailRow label="Priority" value={request.priority} />
                  <DetailRow label="Description" value='"Display begins flickering after approximately 20 minutes of use."' block />
                </>
              )}

              {request.type === "TRANSFER" && (
                <>
                  <DetailRow label="Asset" value={`${request.asset} (${request.assetId})`} />
                  <DetailRow label="Transfer To" value="Neha Gupta" />
                  <DetailRow label="Destination Department" value="Engineering" />
                  <DetailRow label="Reason" value='"Employee reassigned to new project."' block />
                </>
              )}

              {request.type === "ALLOCATION" && (
                <>
                  <DetailRow label="Asset" value={`${request.asset} (${request.assetId})`} />
                  <DetailRow label="Needed from" value={request.neededFrom ? new Date(request.neededFrom).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—"} />
                  <DetailRow label="Return by" value={request.neededUntil ? new Date(request.neededUntil).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—"} />
                  <DetailRow label="Requester" value={request.requestedBy} />
                  <DetailRow label="Department" value={request.department} />
                  {request.reason ? (
                    <DetailRow label="Reason" value={request.reason} block />
                  ) : null}
                </>
              )}
            </div>
          </div>

          {/* CONTEXTUAL INFO */}
          <div className="flex flex-col gap-3">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">Contextual Information</h3>
            <div className="flex flex-col gap-4 rounded-xl border border-[#10201E]/10 bg-[#f4f7f6] p-5">
              {request.type === "RETURN" && (
                <>
                  <DetailRow label="Expected Return Date" value="24 Jul 2026" />
                  <DetailRow label="Overdue Status" value="Not Overdue" />
                </>
              )}
              {request.type === "MAINTENANCE" && (
                <>
                  <DetailRow label="Current Asset Status" value="Active (Allocated)" />
                  <DetailRow label="Previous Maintenance" value="None in last 6 months" />
                </>
              )}
              {request.type === "TRANSFER" && (
                <>
                  <DetailRow label="Current Allocation" value="Active" />
                  <DetailRow label="Existing Requests" value="None pending" />
                </>
              )}
            </div>
          </div>

          {/* TIMELINE */}
          <div className="flex flex-col gap-3 mb-6">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">Approval Timeline</h3>
            <div className="flex flex-col relative pl-2 pt-2">
              <div className="absolute left-4 top-4 bottom-8 w-px bg-[#10201E]/10" />
              
              <div className="flex items-start gap-4 pb-6 relative">
                <div className="relative z-10 flex size-5 items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc] text-[#0f766e]">
                  <CheckCircle2 className="size-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#10201E]">REQUEST SUBMITTED</span>
                  <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#667572]">12 Jul 2026 · 11:42 AM</span>
                </div>
              </div>

              {request.status === "PENDING" && (
                <div className="flex items-start gap-4 pb-6 relative">
                  <div className="relative z-10 flex size-5 items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc] text-[#f59e0b]">
                    <Clock className="size-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#10201E]">PENDING REVIEW</span>
                    <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#667572]">Current Step</span>
                  </div>
                </div>
              )}
              
              {request.status === "APPROVED" && (
                <div className="flex items-start gap-4 pb-6 relative">
                  <div className="relative z-10 flex size-5 items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc] text-[#0f766e]">
                    <CheckCircle2 className="size-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#10201E]">APPROVED</span>
                    <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#667572]">Just now</span>
                  </div>
                </div>
              )}

              {request.status === "REJECTED" && (
                <div className="flex items-start gap-4 pb-6 relative">
                  <div className="relative z-10 flex size-5 items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc] text-[#ef4444]">
                    <CheckCircle2 className="size-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#10201E]">REJECTED</span>
                    <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#667572]">Just now</span>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4 relative">
                <div className="relative z-10 flex size-5 items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc] text-[#10201E]/20">
                  <Circle className="size-2.5 fill-current" />
                </div>
                <div className="flex flex-col">
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#667572]">DECISION</span>
                  <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#667572]">Waiting</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* STICKY FOOTER */}
        {request.status === "PENDING" && (
          <div className="flex items-center justify-between border-t border-[#10201e]/10 bg-white px-6 py-4 shrink-0">
            <Button 
              variant="outline" 
              onClick={() => setRejectOpen(true)}
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 font-[family-name:var(--font-inter)] font-semibold"
            >
              Reject
            </Button>
            <Button 
              onClick={() => setApproveOpen(true)}
              className="bg-[#0f766e] font-[family-name:var(--font-inter)] font-semibold text-white hover:bg-[#0f766e]/90"
            >
              Approve Request
            </Button>
          </div>
        )}

      </SheetContent>

      <ApproveDialog 
        open={approveOpen} 
        onOpenChange={setApproveOpen} 
        request={request}
        onSuccess={() => onStatusChange(request.id, "APPROVED")}
      />
      <RejectDialog 
        open={rejectOpen} 
        onOpenChange={setRejectOpen} 
        request={request}
        onSuccess={() => onStatusChange(request.id, "REJECTED")}
      />
    </Sheet>
  );
}

function DetailRow({ label, value, block }: { label: string; value: string, block?: boolean }) {
  if (block) {
    return (
      <div className="flex flex-col gap-1.5 pt-1">
        <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">{label}</span>
        <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E] leading-relaxed">{value}</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">{label}</span>
      <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">{value}</span>
    </div>
  );
}
