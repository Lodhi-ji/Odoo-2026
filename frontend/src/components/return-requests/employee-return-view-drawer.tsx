"use client";

import { format } from "date-fns";
import { X, ImageIcon, Clock, FileCheck, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type ReturnStatus = "PENDING" | "APPROVED" | "COMPLETED" | "REJECTED";

interface ReturnHistoryItem {
  id: string;
  assetTag: string;
  assetName: string;
  category: string;
  returnRequestedAt: string;
  returnedAt: string | null;
  status: ReturnStatus;
  conditionImageName: string | null;
  holderEmail: string;
}

interface Props {
  returnItem: ReturnHistoryItem;
  onClose: () => void;
}

const inter = "font-[family-name:var(--font-inter)]";

function getStatusStyle(status: ReturnStatus) {
  switch (status) {
    case "PENDING":   return { badge: "bg-amber-50 text-amber-700",  icon: AlertCircle,   iconColor: "text-amber-500" };
    case "APPROVED":  return { badge: "bg-blue-50 text-blue-700",    icon: CheckCircle2,  iconColor: "text-blue-500" };
    case "COMPLETED": return { badge: "bg-[#0f766e]/10 text-[#0f766e]", icon: FileCheck,  iconColor: "text-[#0f766e]" };
    case "REJECTED":  return { badge: "bg-red-50 text-red-700",      icon: XCircle,       iconColor: "text-red-500" };
  }
}

const STATUS_DESCRIPTION: Record<ReturnStatus, string> = {
  PENDING:   "Your return request has been submitted and is awaiting manager review.",
  APPROVED:  "Your return request has been approved. Please physically return the asset.",
  COMPLETED: "Your return has been fully processed and recorded in the system.",
  REJECTED:  "Your return request was not approved. Please contact your manager.",
};

export function EmployeeReturnViewDrawer({ returnItem, onClose }: Props) {
  const style = getStatusStyle(returnItem.status);
  const StatusIcon = style.icon;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-[#10201E]/30 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Drawer Panel */}
      <div
        className={`relative h-full w-full max-w-[440px] bg-[#fbfdfc] border-l border-[#DDE3E1] flex flex-col shadow-2xl overflow-y-auto ${inter}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#DDE3E1] bg-white">
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-[16px] font-bold text-[#10201E] ${inter}`}>{returnItem.id}</h2>
              <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} ${style.badge}`}>
                {returnItem.status}
              </span>
            </div>
            <p className={`text-[12px] text-[#667572] mt-0.5 ${inter}`}>
              Requested {format(new Date(returnItem.returnRequestedAt), "dd MMM yyyy · hh:mm a")}
            </p>
          </div>
          <button
            id="return-view-close"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg hover:bg-[#f4f7f6] transition-colors text-[#667572] hover:text-[#10201E]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-6">
          {/* Status Banner */}
          <div className={`flex items-start gap-3 rounded-xl p-4 border ${
            returnItem.status === "REJECTED"
              ? "border-red-200 bg-red-50"
              : returnItem.status === "COMPLETED"
              ? "border-[#0f766e]/20 bg-[#0f766e]/5"
              : returnItem.status === "APPROVED"
              ? "border-blue-200 bg-blue-50"
              : "border-amber-200 bg-amber-50"
          }`}>
            <StatusIcon className={`size-5 shrink-0 mt-0.5 ${style.iconColor}`} />
            <p className={`text-[13px] ${inter} ${
              returnItem.status === "REJECTED" ? "text-red-800"
              : returnItem.status === "COMPLETED" ? "text-[#0f766e]"
              : returnItem.status === "APPROVED" ? "text-blue-800"
              : "text-amber-800"
            }`}>
              {STATUS_DESCRIPTION[returnItem.status]}
            </p>
          </div>

          {/* Asset Details */}
          <div className="flex flex-col gap-3">
            <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
              Asset Details
            </span>
            <div className="rounded-xl border border-[#DDE3E1] bg-white p-4 flex flex-col gap-0.5">
              <span className={`text-[14px] font-bold text-[#10201E] ${inter}`}>{returnItem.assetName}</span>
              <span className={`text-[12px] text-[#667572] ${inter}`}>
                {returnItem.assetTag} · {returnItem.category}
              </span>
            </div>
          </div>

          {/* Return Timeline */}
          <div className="flex flex-col gap-3">
            <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
              Return Timeline
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 rounded-xl border border-[#DDE3E1] bg-white p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <Clock className="size-3.5 text-[#667572]" />
                  <span className={`text-[10px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
                    Return Requested
                  </span>
                </div>
                <span className={`text-[12px] font-medium text-[#10201E] ${inter}`}>
                  {format(new Date(returnItem.returnRequestedAt), "dd MMM yyyy")}
                </span>
                <span className={`text-[11px] text-[#667572] ${inter}`}>
                  {format(new Date(returnItem.returnRequestedAt), "hh:mm a")}
                </span>
              </div>
              <div className="flex flex-col gap-1 rounded-xl border border-[#DDE3E1] bg-white p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="size-3.5 text-[#667572]" />
                  <span className={`text-[10px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
                    Returned On
                  </span>
                </div>
                {returnItem.returnedAt ? (
                  <>
                    <span className={`text-[12px] font-medium text-[#10201E] ${inter}`}>
                      {format(new Date(returnItem.returnedAt), "dd MMM yyyy")}
                    </span>
                    <span className={`text-[11px] text-[#667572] ${inter}`}>
                      {format(new Date(returnItem.returnedAt), "hh:mm a")}
                    </span>
                  </>
                ) : (
                  <span className={`text-[12px] text-[#667572]/60 ${inter}`}>—</span>
                )}
              </div>
            </div>
          </div>

          {/* Condition Image */}
          <div className="flex flex-col gap-3">
            <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
              Condition Image
            </span>
            {returnItem.conditionImageName ? (
              <div className="flex items-center gap-3 rounded-xl border border-[#DDE3E1] bg-white px-4 py-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-[#f4f7f6] border border-[#DDE3E1]">
                  <ImageIcon className="size-4 text-[#667572]" />
                </div>
                <span className={`text-[13px] font-medium text-[#10201E] truncate ${inter}`}>
                  {returnItem.conditionImageName}
                </span>
              </div>
            ) : (
              <div className={`rounded-xl border border-[#DDE3E1] bg-[#f4f7f6]/30 px-4 py-4 text-[13px] text-[#667572] ${inter}`}>
                No condition image was uploaded with this return request.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto px-6 py-4 border-t border-[#DDE3E1] bg-white">
          <Button
            id="return-view-done"
            className={`w-full h-10 bg-[#061614] hover:bg-[#061614]/90 text-white text-[13px] font-semibold rounded-lg ${inter}`}
            onClick={onClose}
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
