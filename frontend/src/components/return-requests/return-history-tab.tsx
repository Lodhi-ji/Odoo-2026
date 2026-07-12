/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { ReturnDetailsDrawer } from "./return-details-drawer";

const HISTORY_MOCK = [
  { id: "RET-2026-000", asset: "iPad Pro", requestedBy: "Rahul Verma", department: "Design", expectedReturn: "10 Jul 2026", submittedOn: "08 Jul 2026", status: "Completed", condition: "Excellent", approvedBy: "Amit Patel" },
  { id: "RET-2026-00-1", asset: "Standing Desk", requestedBy: "Sanya Mir", department: "HR", expectedReturn: "15 Jun 2026", submittedOn: "12 Jun 2026", status: "Completed", condition: "Good", approvedBy: "Priya Shah" },
];

export function ReturnHistoryTab() {
  const [selectedRequest, setSelectedRequest] = useState<Record<string, any> | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col">
        <h2 className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Completed Returns</h2>
        <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">History of fully processed and completed asset returns.</p>
      </div>
      
      <div className="flex flex-col gap-4 relative before:absolute before:left-[17px] before:top-4 before:bottom-4 before:w-px before:bg-[#10201E]/10 pl-10">
        {HISTORY_MOCK.map((item) => (
          <div key={item.id} className="relative rounded-xl border border-[#10201E]/10 bg-white p-5 shadow-sm transition-all hover:border-[#10201E]/20">
            {/* Timeline dot */}
            <div className="absolute left-[-42px] top-5 flex size-[22px] items-center justify-center rounded-full bg-white ring-4 ring-[#fbfdfc] border border-[#14b8a6]">
              <CheckCircle2 className="size-3 text-[#14b8a6]" />
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-[family-name:var(--font-inter)] text-[15px] font-bold text-[#10201E]">{item.asset}</span>
                <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Returned by {item.requestedBy} • {item.submittedOn}</span>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-end gap-1">
                  <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Condition</span>
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{item.condition}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">Approved By</span>
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">{item.approvedBy}</span>
                </div>
                <Button 
                  variant="outline" 
                  className="h-8 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[12px] font-semibold text-[#10201E]"
                  onClick={() => setSelectedRequest(item)}
                >
                  View Details
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ReturnDetailsDrawer 
        open={!!selectedRequest}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
        request={selectedRequest}
      />
    </div>
  );
}
