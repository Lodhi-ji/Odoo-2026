/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { CheckCircle2, Clock, ArrowRight, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: Record<string, any> | null; // using any for mock
}

const TIMELINE = [
  { status: "Request Created", date: "22 Jul 2026, 10:00 AM", active: true, icon: Clock, color: "text-[#667572]" },
  { status: "Manager Review", date: "22 Jul 2026, 02:30 PM", active: true, icon: CheckCircle2, color: "text-[#0f766e]" },
  { status: "Approved", date: "22 Jul 2026, 02:35 PM", active: true, icon: CheckCircle2, color: "text-[#0f766e]" },
  { status: "Asset Received", date: "Pending", active: false, icon: ArrowRight, color: "text-[#667572]/50" },
  { status: "Inspection Complete", date: "Pending", active: false, icon: ArrowRight, color: "text-[#667572]/50" },
  { status: "Inventory Updated", date: "Pending", active: false, icon: ArrowRight, color: "text-[#667572]/50" },
];

export function ReturnDetailsDrawer({ open, onOpenChange, request }: DrawerProps) {
  if (!request) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col overflow-y-auto sm:max-w-md bg-[#fbfdfc] border-l-[#10201e]/10 p-0">
        <div className="flex flex-col border-b border-[#10201e]/10 bg-white px-6 py-5">
          <SheetHeader className="text-left space-y-1">
            <div className="flex items-center justify-between">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">
                {request.id}
              </SheetTitle>
              <span className={cn(
                "rounded-full px-2.5 py-1 font-[family-name:var(--font-inter)] text-[11px] font-semibold",
                request.status === "Approved" ? "bg-[#0f766e]/10 text-[#0f766e]" :
                request.status === "Pending" ? "bg-[#f59e0b]/10 text-[#f59e0b]" :
                request.status === "Completed" ? "bg-[#14b8a6]/10 text-[#14b8a6]" :
                "bg-[#ef4444]/10 text-[#ef4444]"
              )}>
                {request.status}
              </span>
            </div>
            <SheetDescription className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
              Return requested on {request.submittedOn}
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="flex flex-col gap-6 p-6">
          {/* Asset Details */}
          <div className="flex flex-col gap-3">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">Asset Details</h3>
            <div className="flex items-center justify-between rounded-xl border border-[#10201E]/10 bg-white p-4">
              <div className="flex flex-col">
                <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">{request.asset}</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">AF-0114 • {request.department}</span>
              </div>
            </div>
          </div>

          {/* Requester Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Requester</span>
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{request.requestedBy}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Expected Return</span>
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{request.expectedReturn}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Reason</span>
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">Completed Work</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Condition</span>
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">Excellent</span>
            </div>
          </div>

          {/* Remarks */}
          <div className="flex flex-col gap-1">
            <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Remarks</span>
            <p className="rounded-lg bg-[#f4f7f6] p-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">
              Project has concluded successfully, no longer require this asset for daily operations.
            </p>
          </div>

          {/* Attachments */}
          <div className="flex flex-col gap-2">
            <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Attachments</span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-md border border-[#10201E]/10 bg-white px-3 py-2">
                <Upload className="size-4 text-[#667572]" />
                <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#10201E]">condition_front.jpg</span>
              </div>
            </div>
          </div>

          {/* Approval Timeline */}
          <div className="flex flex-col gap-4 mt-2">
            <h3 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">Approval Timeline</h3>
            <div className="flex flex-col gap-0 relative">
              <div className="absolute left-2.5 top-2 bottom-6 w-px bg-[#10201E]/10" />
              {TIMELINE.map((step, idx) => (
                <div key={idx} className="flex items-start gap-4 pb-6 relative">
                  <div className={cn("relative z-10 flex size-5 items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc]", step.color)}>
                    <step.icon className="size-3.5" />
                  </div>
                  <div className="flex flex-col pt-0.5">
                    <span className={cn("font-[family-name:var(--font-inter)] text-[13px] font-semibold", step.active ? "text-[#10201E]" : "text-[#667572]")}>{step.status}</span>
                    <span className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">{step.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
