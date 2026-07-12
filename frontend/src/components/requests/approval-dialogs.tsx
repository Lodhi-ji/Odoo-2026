/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ApproveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: any;
  onSuccess: () => void | Promise<void>;
}

export function ApproveDialog({ open, onOpenChange, request, onSuccess }: ApproveDialogProps) {
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onSuccess();
      onOpenChange(false);
      setNote("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed");
    } finally {
      setLoading(false);
    }
  };

  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Approve Request?</DialogTitle>
          <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
            Confirm approval of {request.type.toLowerCase()} request for {request.asset}.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-2 py-4">
          <label className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">
            Approval Note (Optional)
          </label>
          <textarea 
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="h-24 w-full rounded-md border border-[#10201E]/10 p-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#0f766e]"
            placeholder="Add an optional note..."
            disabled={loading}
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            disabled={loading}
            className="border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]"
          >
            Cancel
          </Button>
          <Button 
            onClick={() => void handleApprove()} 
            disabled={loading}
            className="bg-[#0f766e] font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#0f766e]/90"
          >
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            {loading ? "Approving..." : "Confirm Approval"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface RejectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: any;
  onSuccess: () => void | Promise<void>;
}

export function RejectDialog({ open, onOpenChange, request, onSuccess }: RejectDialogProps) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");

  const handleReject = async () => {
    if (!reason.trim()) {
      toast.error("Rejection reason is required");
      return;
    }
    setLoading(true);
    try {
      await onSuccess();
      onOpenChange(false);
      setReason("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed");
    } finally {
      setLoading(false);
    }
  };

  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">Reject Request</DialogTitle>
          <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
            You are rejecting {request.type.toLowerCase()} request for {request.asset}.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-2 py-4">
          <label className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">
            Rejection Reason <span className="text-red-500">*</span>
          </label>
          <textarea 
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="h-24 w-full rounded-md border border-[#10201E]/10 p-3 font-[family-name:var(--font-inter)] text-[13px] text-[#10201E] outline-none focus:border-[#ef4444]"
            placeholder="Explain why this request is being rejected..."
            disabled={loading}
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            disabled={loading}
            className="border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]"
          >
            Cancel
          </Button>
          <Button 
            onClick={() => void handleReject()} 
            disabled={loading || reason.trim().length === 0}
            className="bg-[#ef4444] font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#ef4444]/90"
          >
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            {loading ? "Rejecting..." : "Reject Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
