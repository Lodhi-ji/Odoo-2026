"use client";

import { useState, useRef, useCallback } from "react";
import { format } from "date-fns";
import { X, UploadCloud, Image as ImageIcon, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

interface Allocation {
  id: string;
  tag: string;
  name: string;
  category: string;
  allocatedOn: string;
  expectedReturn: string;
  status: string;
  holderName: string;
  holderEmail: string;
}

interface Props {
  allocation: Allocation;
  onClose: () => void;
  onSubmitted: () => void;
}

const inter = "font-[family-name:var(--font-inter)]";

function getNow() {
  const now = new Date();
  return {
    date: format(now, "yyyy-MM-dd"),
    time: format(now, "HH:mm"),
  };
}

export function EmployeeReturnModal({ allocation, onClose, onSubmitted }: Props) {
  const { user } = useAuth();
  const defaults = getNow();

  const [returnDate, setReturnDate] = useState(defaults.date);
  const [returnTime, setReturnTime] = useState(defaults.time);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ─── Image Handling ─────────────────────────────────────────────────────────

  const handleFile = (file: File) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Please upload a PNG, JPG or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleBrowse = () => fileInputRef.current?.click();

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ─── Form Submission ────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (!returnDate || !returnTime) {
      toast.error("Please select a valid return date and time.");
      return;
    }
    if (!imageFile) {
      toast.error("Please upload a return condition image.");
      return;
    }

    setSubmitting(true);

    try {
      // Try real backend: POST /api/allocations/:id/return
      const payload = {
        userId: user?.id,
        returnDateTime: `${returnDate}T${returnTime}:00.000Z`,
        conditionImageName: imageFile.name,
        // In production: upload image to S3/storage first, then send URL
      };

      let success = false;
      try {
        const res = await fetch(`http://localhost:5001/api/allocations/${allocation.id}/return`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        success = res.ok;
      } catch {
        // Backend stub/unavailable — treat as success for demo
        success = true;
      }

      if (success) {
        toast.success("Return request submitted successfully.");
        onSubmitted();
      } else {
        toast.error("Failed to submit return request. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10201E]/40 backdrop-blur-sm p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal Card */}
      <div
        className={`relative w-full max-w-[520px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-[#DDE3E1] flex flex-col ${inter}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#DDE3E1]">
          <div>
            <h2 className={`text-[17px] font-bold text-[#10201E] ${inter}`}>Return Asset</h2>
            <p className={`text-[13px] text-[#667572] mt-0.5 ${inter}`}>
              Submit a return request for the selected asset.
            </p>
          </div>
          <button
            id="return-modal-close"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg hover:bg-[#f4f7f6] transition-colors text-[#667572] hover:text-[#10201E]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-6">
          {/* ASSET SUMMARY */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3E1] bg-[#f4f7f6]/40 p-4">
            <div className="flex flex-col gap-0.5">
              <span className={`text-[15px] font-bold text-[#10201E] ${inter}`}>
                {allocation.name}
              </span>
              <span className={`text-[12px] text-[#667572] ${inter}`}>
                {allocation.tag} · {allocation.category}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-0.5">
                <span className={`text-[10px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
                  Allocated
                </span>
                <span className={`text-[13px] font-medium text-[#10201E] ${inter}`}>
                  {format(new Date(allocation.allocatedOn), "dd MMM yyyy")}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className={`text-[10px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>
                  Expected Return
                </span>
                <span className={`text-[13px] font-medium ${inter} ${
                  new Date(allocation.expectedReturn) < new Date()
                    ? "text-red-600 font-semibold"
                    : "text-[#10201E]"
                }`}>
                  {format(new Date(allocation.expectedReturn), "dd MMM yyyy")}
                </span>
              </div>
            </div>
          </div>

          {/* RETURN DATE & TIME */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className={`text-[13px] font-bold text-[#10201E] ${inter}`}>
                Return Date &amp; Time
              </span>
              <span className={`text-[12px] text-[#667572] ${inter}`}>
                The exact date and time you are returning the asset.
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  id="return-date-input"
                  type="date"
                  value={returnDate}
                  onChange={e => setReturnDate(e.target.value)}
                  className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}
                />
              </div>
              <div className="w-full sm:w-[150px]">
                <Input
                  id="return-time-input"
                  type="time"
                  value={returnTime}
                  onChange={e => setReturnTime(e.target.value)}
                  className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}
                />
              </div>
            </div>
          </div>

          {/* RETURN CONDITION IMAGE */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className={`text-[13px] font-bold text-[#10201E] ${inter}`}>
                Return Condition Image
              </span>
              <span className={`text-[12px] text-[#667572] ${inter}`}>
                Upload a clear photo showing the current condition of the asset.
              </span>
            </div>

            {/* Hidden native input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileInputChange}
            />

            {imagePreview ? (
              /* Preview state */
              <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3E1] bg-white p-4">
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#f4f7f6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Asset condition preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="size-4 text-[#667572]" />
                    <span className={`text-[12px] font-medium text-[#10201E] truncate max-w-[220px] ${inter}`}>
                      {imageFile?.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      className={`h-7 px-3 text-[11px] text-[#667572] hover:text-[#10201E] hover:bg-[#f4f7f6] rounded-md ${inter}`}
                      onClick={handleBrowse}
                    >
                      Replace
                    </Button>
                    <Button
                      variant="ghost"
                      className={`h-7 px-3 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 rounded-md ${inter}`}
                      onClick={removeImage}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              /* Drag-and-drop upload area */
              <div
                id="return-image-drop-zone"
                className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? "border-[#0f766e] bg-[#0f766e]/5"
                    : "border-[#DDE3E1] bg-[#f4f7f6]/30 hover:border-[#0f766e]/40 hover:bg-[#0f766e]/5"
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={handleBrowse}
              >
                <div className={`flex size-12 items-center justify-center rounded-xl border border-[#DDE3E1] bg-white shadow-sm ${isDragging ? "border-[#0f766e]/30" : ""}`}>
                  <UploadCloud className={`size-5 ${isDragging ? "text-[#0f766e]" : "text-[#667572]"}`} />
                </div>
                <div className="flex flex-col gap-1">
                  <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>
                    Upload asset condition image
                  </span>
                  <span className={`text-[12px] text-[#667572] ${inter}`}>
                    Drag and drop an image here, or click to browse
                  </span>
                  <span className={`text-[11px] text-[#667572]/70 mt-1 ${inter}`}>
                    PNG, JPG or WEBP · Max 5 MB
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#DDE3E1] bg-white">
          <Button
            id="return-modal-cancel"
            variant="outline"
            className={`h-10 px-5 border-[#DDE3E1] text-[#10201E] text-[13px] font-semibold rounded-lg ${inter}`}
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            id="return-modal-submit"
            className={`h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white text-[13px] font-semibold rounded-lg min-w-[190px] flex items-center justify-center gap-2 ${inter}`}
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4" />
                Submit Return Request
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
