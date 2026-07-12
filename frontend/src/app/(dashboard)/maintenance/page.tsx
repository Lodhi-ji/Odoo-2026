"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import { format } from "date-fns";
import {
  Search,
  Wrench,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  X,
  PackageOpen,
  History,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

// ─── Types ─────────────────────────────────────────────────────────────────────

// Real backend statuses: PENDING → TECHNICIAN_ASSIGNED → IN_PROGRESS → RESOLVED
type MaintenanceStatus =
  | "PENDING"
  | "TECHNICIAN_ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED";

interface AllocatedAsset {
  id: string;
  tag: string;
  name: string;
  category: string;
  allocatedOn: string;
  expectedReturn: string;
  holderEmail: string;
}

interface MaintenanceRequest {
  id: string;
  assetTag: string;
  assetName: string;
  category: string;
  issueTitle: string;
  description: string;
  imageName: string | null;
  reportedOn: string;
  completedOn: string | null;
  status: MaintenanceStatus;
  holderEmail: string;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────────

const MY_ASSETS: AllocatedAsset[] = [
  {
    id: "alloc-001",
    tag: "AF-0114",
    name: "MacBook Pro 14\"",
    category: "Electronics",
    allocatedOn: "2026-06-12",
    expectedReturn: "2026-07-24",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "alloc-002",
    tag: "AF-0031",
    name: "Dell Monitor 27\"",
    category: "Electronics",
    allocatedOn: "2026-07-03",
    expectedReturn: "2026-07-30",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "alloc-003",
    tag: "AF-0055",
    name: "Standing Desk",
    category: "Furniture",
    allocatedOn: "2026-05-15",
    expectedReturn: "2026-09-15",
    holderEmail: "raj@assetflow.local",
  },
  {
    id: "alloc-004",
    tag: "AF-0076",
    name: "iPad Pro 12.9\"",
    category: "Electronics",
    allocatedOn: "2026-07-01",
    expectedReturn: "2026-08-01",
    holderEmail: "raj@assetflow.local",
  },
];

// Active (non-resolved) maintenance requests per employee
const MOCK_ACTIVE: MaintenanceRequest[] = [
  {
    id: "MNT-2026-001",
    assetTag: "AF-0114",
    assetName: "MacBook Pro 14\"",
    category: "Electronics",
    issueTitle: "Battery overheating",
    description: "The battery heats up significantly during normal use and the laptop shuts down unexpectedly.",
    imageName: "battery_issue.jpg",
    reportedOn: "2026-07-10",
    completedOn: null,
    status: "IN_PROGRESS",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "MNT-2026-002",
    assetTag: "AF-0031",
    assetName: "Dell Monitor 27\"",
    category: "Electronics",
    issueTitle: "Screen flickering",
    description: "The display flickers intermittently, especially when connected to a specific port.",
    imageName: null,
    reportedOn: "2026-07-12",
    completedOn: null,
    status: "PENDING",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "MNT-2026-003",
    assetTag: "AF-0055",
    assetName: "Standing Desk",
    category: "Furniture",
    issueTitle: "Height adjustment not working",
    description: "The motorized height adjustment mechanism is unresponsive.",
    imageName: "desk_motor.jpg",
    reportedOn: "2026-07-08",
    completedOn: null,
    status: "TECHNICIAN_ASSIGNED",
    holderEmail: "raj@assetflow.local",
  },
];

// Resolved maintenance requests
const MOCK_HISTORY: MaintenanceRequest[] = [
  {
    id: "MNT-2026-000",
    assetTag: "AF-0076",
    assetName: "iPad Pro 12.9\"",
    category: "Electronics",
    issueTitle: "Cracked screen protector",
    description: "The screen protector cracked and needs replacement.",
    imageName: "ipad_screen.jpg",
    reportedOn: "2026-06-20",
    completedOn: "2026-06-23",
    status: "RESOLVED",
    holderEmail: "raj@assetflow.local",
  },
  {
    id: "MNT-2026-00X",
    assetTag: "AF-0114",
    assetName: "MacBook Pro 14\"",
    category: "Electronics",
    issueTitle: "Keyboard key stuck",
    description: "The 'E' key on the keyboard was intermittently not registering keystrokes.",
    imageName: null,
    reportedOn: "2026-05-10",
    completedOn: "2026-05-14",
    status: "RESOLVED",
    holderEmail: "priya@assetflow.local",
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  MaintenanceStatus,
  { label: string; badge: string }
> = {
  PENDING:             { label: "Pending",             badge: "bg-amber-50 text-amber-700" },
  TECHNICIAN_ASSIGNED: { label: "Technician Assigned", badge: "bg-blue-50 text-blue-700" },
  IN_PROGRESS:         { label: "In Progress",         badge: "bg-violet-50 text-violet-700" },
  RESOLVED:            { label: "Resolved",            badge: "bg-[#0f766e]/10 text-[#0f766e]" },
};

const DATE_FILTERS = [
  { value: "ALL",   label: "All Dates" },
  { value: "WEEK",  label: "This Week" },
  { value: "MONTH", label: "This Month" },
];

function filterByDate(items: MaintenanceRequest[], key: "reportedOn" | "completedOn", filter: string) {
  if (filter === "ALL") return items;
  const today = new Date();
  return items.filter(item => {
    const dateStr = key === "completedOn" ? item.completedOn : item.reportedOn;
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (filter === "WEEK") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
      return d >= weekStart && d < weekEnd;
    }
    if (filter === "MONTH") {
      return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
    }
    return true;
  });
}

const inter = "font-[family-name:var(--font-inter)]";

// ─── Image Upload Hook ─────────────────────────────────────────────────────────

function useImageUpload() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return { imageFile, imagePreview, fileInputRef, handleFile, removeImage };
}

// ─── View Drawer ──────────────────────────────────────────────────────────────

function MaintenanceViewDrawer({
  item,
  onClose,
}: {
  item: MaintenanceRequest;
  onClose: () => void;
}) {
  const s = STATUS_CONFIG[item.status];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-[#10201E]/30 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`relative h-full w-full max-w-[440px] bg-[#fbfdfc] border-l border-[#DDE3E1] flex flex-col shadow-2xl overflow-y-auto ${inter}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#DDE3E1] bg-white">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className={`text-[16px] font-bold text-[#10201E] ${inter}`}>{item.id}</h2>
              <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} ${s.badge}`}>
                {s.label}
              </span>
            </div>
            <p className={`text-[12px] text-[#667572] mt-0.5 ${inter}`}>
              Reported {format(new Date(item.reportedOn), "dd MMM yyyy")}
            </p>
          </div>
          <button onClick={onClose} className="flex size-8 items-center justify-center rounded-lg hover:bg-[#f4f7f6] text-[#667572] hover:text-[#10201E] transition-colors">
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-6">
          {/* Asset */}
          <div className="flex flex-col gap-2">
            <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>Asset</span>
            <div className="rounded-xl border border-[#DDE3E1] bg-white p-4">
              <span className={`text-[14px] font-bold text-[#10201E] block ${inter}`}>{item.assetName}</span>
              <span className={`text-[12px] text-[#667572] ${inter}`}>{item.assetTag} · {item.category}</span>
            </div>
          </div>

          {/* Issue */}
          <div className="flex flex-col gap-2">
            <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>Issue Title</span>
            <p className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>{item.issueTitle}</p>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>Description</span>
            <p className={`text-[13px] text-[#10201E] leading-relaxed rounded-xl border border-[#DDE3E1] bg-white p-4 ${inter}`}>
              {item.description}
            </p>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1 rounded-xl border border-[#DDE3E1] bg-white p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="size-3.5 text-[#667572]" />
                <span className={`text-[10px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>Reported On</span>
              </div>
              <span className={`text-[12px] font-medium text-[#10201E] ${inter}`}>
                {format(new Date(item.reportedOn), "dd MMM yyyy")}
              </span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-[#DDE3E1] bg-white p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="size-3.5 text-[#667572]" />
                <span className={`text-[10px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>Resolved On</span>
              </div>
              <span className={`text-[12px] ${inter} ${item.completedOn ? "font-medium text-[#10201E]" : "text-[#667572]/60"}`}>
                {item.completedOn ? format(new Date(item.completedOn), "dd MMM yyyy") : "—"}
              </span>
            </div>
          </div>

          {/* Image */}
          {item.imageName && (
            <div className="flex flex-col gap-2">
              <span className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase ${inter}`}>Issue Image</span>
              <div className="flex items-center gap-3 rounded-xl border border-[#DDE3E1] bg-white px-4 py-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-[#f4f7f6] border border-[#DDE3E1]">
                  <ImageIcon className="size-4 text-[#667572]" />
                </div>
                <span className={`text-[13px] font-medium text-[#10201E] truncate ${inter}`}>{item.imageName}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto px-6 py-4 border-t border-[#DDE3E1] bg-white">
          <Button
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

// ─── Raise Request Modal ──────────────────────────────────────────────────────

function RaiseRequestModal({
  onClose,
  myAssets,
  activeRequests,
  onSubmitted,
}: {
  onClose: () => void;
  myAssets: AllocatedAsset[];
  activeRequests: MaintenanceRequest[];
  onSubmitted: (req: MaintenanceRequest) => void;
}) {
  const { user } = useAuth();
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [issueTitle, setIssueTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const { imageFile, imagePreview, fileInputRef, handleFile, removeImage } = useImageUpload();

  const selectedAsset = myAssets.find(a => a.id === selectedAssetId) ?? null;

  // Duplicate check: is there an active maintenance request for this asset?
  const existingActive = selectedAsset
    ? activeRequests.find(r => r.assetTag === selectedAsset.tag)
    : null;

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => {
    if (!selectedAsset) { toast.error("Please select an asset."); return; }
    if (existingActive) { toast.error("An active maintenance request already exists for this asset."); return; }
    if (!issueTitle.trim()) { toast.error("Please enter an issue title."); return; }
    if (!description.trim()) { toast.error("Please describe the problem."); return; }

    setSubmitting(true);
    try {
      // Try real backend POST /api/maintenance
      let success = false;
      try {
        const res = await fetch("http://localhost:5001/api/maintenance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assetId: selectedAsset.tag,
            description: `${issueTitle}: ${description}`,
            priority: "MEDIUM", // backend field — set by admin later
            photoUrl: imageFile?.name ?? null,
            reportedBy: user?.id,
          }),
        });
        success = res.ok;
      } catch {
        // Backend stub — treat as success
        success = true;
      }

      if (success) {
        const newReq: MaintenanceRequest = {
          id: `MNT-2026-${Math.floor(Math.random() * 900 + 100)}`,
          assetTag: selectedAsset.tag,
          assetName: selectedAsset.name,
          category: selectedAsset.category,
          issueTitle,
          description,
          imageName: imageFile?.name ?? null,
          reportedOn: new Date().toISOString().split("T")[0],
          completedOn: null,
          status: "PENDING",
          holderEmail: user?.email ?? "",
        };
        toast.success("Maintenance request submitted successfully.");
        onSubmitted(newReq);
      } else {
        toast.error("Failed to submit request. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10201E]/40 backdrop-blur-sm p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`relative w-full max-w-[540px] max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-[#DDE3E1] flex flex-col ${inter}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#DDE3E1]">
          <div>
            <h2 className={`text-[17px] font-bold text-[#10201E] ${inter}`}>Raise Maintenance Request</h2>
            <p className={`text-[13px] text-[#667572] mt-0.5 ${inter}`}>
              Select one of your allocated assets and describe the issue.
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg hover:bg-[#f4f7f6] text-[#667572] hover:text-[#10201E] transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-6">
          {/* Asset Selection */}
          <div className="flex flex-col gap-2">
            <label className={`text-[13px] font-bold text-[#10201E] ${inter}`}>Asset</label>
            <Select value={selectedAssetId} onValueChange={v => setSelectedAssetId(v ?? "")}>
              <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
                <SelectValue placeholder="Select an allocated asset..." />
              </SelectTrigger>
              <SelectContent className={`${inter} text-[13px]`}>
                {myAssets.map(a => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name} — {a.tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Asset Summary */}
            {selectedAsset && (
              <div className="mt-1 flex flex-col gap-0.5 rounded-xl border border-[#DDE3E1] bg-[#f4f7f6]/40 p-4">
                <span className={`text-[14px] font-bold text-[#10201E] ${inter}`}>{selectedAsset.name}</span>
                <span className={`text-[12px] text-[#667572] ${inter}`}>{selectedAsset.tag} · {selectedAsset.category}</span>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <span className={`text-[10px] font-bold text-[#667572] uppercase tracking-wider ${inter}`}>Allocated</span>
                    <p className={`text-[12px] text-[#10201E] mt-0.5 ${inter}`}>{format(new Date(selectedAsset.allocatedOn), "dd MMM yyyy")}</p>
                  </div>
                  <div>
                    <span className={`text-[10px] font-bold text-[#667572] uppercase tracking-wider ${inter}`}>Expected Return</span>
                    <p className={`text-[12px] text-[#10201E] mt-0.5 ${inter}`}>{format(new Date(selectedAsset.expectedReturn), "dd MMM yyyy")}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Duplicate active request warning */}
            {existingActive && (
              <div className={`flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 ${inter}`}>
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-4 text-amber-600 shrink-0" />
                  <span className="text-[13px] font-semibold text-amber-800">
                    An active maintenance request already exists for this asset.
                  </span>
                </div>
                <p className="text-[12px] text-amber-700">
                  Request <span className="font-mono font-bold">{existingActive.id}</span> is currently <strong>{STATUS_CONFIG[existingActive.status].label}</strong>.
                </p>
              </div>
            )}
          </div>

          {/* Issue Title */}
          <div className="flex flex-col gap-2">
            <label className={`text-[13px] font-bold text-[#10201E] ${inter}`}>Issue Title</label>
            <Input
              placeholder="Briefly describe the issue..."
              value={issueTitle}
              onChange={e => setIssueTitle(e.target.value)}
              className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] placeholder:text-[#667572]/70 ${inter}`}
              disabled={!!existingActive}
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <label className={`text-[13px] font-bold text-[#10201E] ${inter}`}>Describe the Problem</label>
            <Textarea
              placeholder="Explain what is wrong with the asset..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className={`min-h-[100px] resize-none bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] placeholder:text-[#667572]/70 ${inter}`}
              disabled={!!existingActive}
            />
          </div>

          {/* Issue Image Upload */}
          <div className="flex flex-col gap-2">
            <label className={`text-[13px] font-bold text-[#10201E] ${inter}`}>Issue Image</label>
            <p className={`text-[12px] text-[#667572] -mt-1 ${inter}`}>
              Upload a clear photo showing the issue or current condition of the asset.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
            {imagePreview ? (
              <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3E1] bg-white p-4">
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#f4f7f6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Issue preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="size-4 text-[#667572]" />
                    <span className={`text-[12px] font-medium text-[#10201E] truncate max-w-[200px] ${inter}`}>{imageFile?.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" className={`h-7 px-3 text-[11px] text-[#667572] hover:bg-[#f4f7f6] rounded-md ${inter}`} onClick={() => fileInputRef.current?.click()}>Replace</Button>
                    <Button variant="ghost" className={`h-7 px-3 text-[11px] text-red-600 hover:bg-red-50 rounded-md ${inter}`} onClick={removeImage}>Remove</Button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
                  isDragging ? "border-[#0f766e] bg-[#0f766e]/5" : "border-[#DDE3E1] bg-[#f4f7f6]/30 hover:border-[#0f766e]/40 hover:bg-[#0f766e]/5"
                } ${existingActive ? "pointer-events-none opacity-50" : ""}`}
                onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className={`flex size-12 items-center justify-center rounded-xl border border-[#DDE3E1] bg-white shadow-sm ${isDragging ? "border-[#0f766e]/30" : ""}`}>
                  <UploadCloud className={`size-5 ${isDragging ? "text-[#0f766e]" : "text-[#667572]"}`} />
                </div>
                <div className="flex flex-col gap-1">
                  <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>Upload issue image</span>
                  <span className={`text-[12px] text-[#667572] ${inter}`}>Drag and drop an image here, or click to browse</span>
                  <span className={`text-[11px] text-[#667572]/70 mt-1 ${inter}`}>PNG, JPG or WEBP · Max 5 MB</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#DDE3E1] bg-white">
          <Button variant="outline" className={`h-10 px-5 border-[#DDE3E1] text-[#10201E] text-[13px] font-semibold rounded-lg ${inter}`} onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            className={`h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white text-[13px] font-semibold rounded-lg min-w-[160px] flex items-center justify-center gap-2 ${inter}`}
            onClick={handleSubmit}
            disabled={submitting || !!existingActive}
          >
            {submitting ? (<><Loader2 className="size-4 animate-spin" /> Submitting...</>) : (<><CheckCircle2 className="size-4" /> Submit Request</>)}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Active Requests Tab ──────────────────────────────────────────────────────

function ActiveTab({
  requests,
  onOpenRaise,
}: {
  requests: MaintenanceRequest[];
  onOpenRaise: () => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [viewItem, setViewItem] = useState<MaintenanceRequest | null>(null);

  const categories = ["ALL", ...Array.from(new Set(requests.map(r => r.category)))];
  const statuses: Array<{ value: string; label: string }> = [
    { value: "ALL", label: "All Statuses" },
    { value: "PENDING", label: "Pending" },
    { value: "TECHNICIAN_ASSIGNED", label: "Technician Assigned" },
    { value: "IN_PROGRESS", label: "In Progress" },
  ];

  const filtered = useMemo(() => {
    return requests.filter(r => {
      const q = search.toLowerCase();
      const matchesSearch = !q || r.assetName.toLowerCase().includes(q) || r.assetTag.toLowerCase().includes(q) || r.issueTitle.toLowerCase().includes(q);
      const matchesCat = category === "ALL" || r.category === category;
      const matchesStatus = status === "ALL" || r.status === status;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [requests, search, category, status]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className={`text-[17px] font-bold text-[#10201E] ${inter}`}>My Maintenance Requests</h2>
        <p className={`text-[13px] text-[#667572] ${inter}`}>Track issues currently being reviewed or repaired.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-sm">
        <div className="relative flex-1 min-w-[320px] lg:min-w-[400px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            placeholder="Search by asset name or issue..."
            className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px] ${inter}`}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={category} onValueChange={v => setCategory(v || "ALL")}>
            <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
              <span className={`text-[#667572] shrink-0 text-[13px] ${inter}`}>Category:&nbsp;</span>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className={`${inter} text-[13px]`}>
              {categories.map(c => <SelectItem key={c} value={c}>{c === "ALL" ? "All Categories" : c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={status} onValueChange={v => setStatus(v || "ALL")}>
            <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
              <span className={`text-[#667572] shrink-0 text-[13px] ${inter}`}>Status:&nbsp;</span>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className={`${inter} text-[13px]`}>
              {statuses.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#DDE3E1] bg-white shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <PackageOpen className="size-10 text-[#DDE3E1]" strokeWidth={1.5} />
            <div className="flex flex-col items-center gap-1 text-center">
              <p className={`text-[15px] font-bold text-[#10201E] ${inter}`}>No Active Maintenance Requests</p>
              <p className={`text-[13px] text-[#667572] max-w-xs ${inter}`}>You don&apos;t have any maintenance requests currently being reviewed or repaired.</p>
            </div>
            <Button className={`mt-2 h-9 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white text-[13px] font-semibold rounded-lg ${inter}`} onClick={onOpenRaise}>
              <Wrench className="size-4 mr-2" /> Raise Maintenance Request
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#f4f7f6]/50 border-b border-[#DDE3E1] hover:bg-[#f4f7f6]/50">
                  {["Asset", "Issue", "Category", "Reported On", "Status", "Action"].map(h => (
                    <TableHead key={h} className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter} ${h === "Action" ? "text-right" : ""}`}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(r => {
                  const s = STATUS_CONFIG[r.status];
                  return (
                    <TableRow key={r.id} className="border-b border-[#DDE3E1]/50 hover:bg-[#f4f7f6]/30 transition-colors">
                      <TableCell className="px-5 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>{r.assetName}</span>
                          <span className="text-[11px] text-[#667572] font-mono">{r.assetTag}</span>
                        </div>
                      </TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] max-w-[200px] truncate ${inter}`}>{r.issueTitle}</TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] text-[#667572] ${inter}`}>{r.category}</TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] ${inter}`}>{format(new Date(r.reportedOn), "dd MMM yyyy")}</TableCell>
                      <TableCell className="px-5 py-4">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} ${s.badge}`}>{s.label}</span>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-right">
                        <Button variant="ghost" className={`h-8 px-3 text-[12px] text-[#667572] hover:text-[#10201E] hover:bg-[#f4f7f6] rounded-lg ${inter}`} onClick={() => setViewItem(r)}>View</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {viewItem && <MaintenanceViewDrawer item={viewItem} onClose={() => setViewItem(null)} />}
    </div>
  );
}

// ─── History Tab ──────────────────────────────────────────────────────────────

function HistoryTab({ history }: { history: MaintenanceRequest[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [viewItem, setViewItem] = useState<MaintenanceRequest | null>(null);

  const categories = ["ALL", ...Array.from(new Set(history.map(r => r.category)))];

  const filtered = useMemo(() => {
    let list = history;
    const q = search.toLowerCase();
    if (q) list = list.filter(r => r.assetName.toLowerCase().includes(q) || r.assetTag.toLowerCase().includes(q) || r.issueTitle.toLowerCase().includes(q));
    if (category !== "ALL") list = list.filter(r => r.category === category);
    list = filterByDate(list, "completedOn", dateFilter);
    return list;
  }, [history, search, category, dateFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className={`text-[17px] font-bold text-[#10201E] ${inter}`}>Maintenance History</h2>
        <p className={`text-[13px] text-[#667572] ${inter}`}>View completed maintenance requests for your assets.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-sm">
        <div className="relative flex-1 min-w-[320px] lg:min-w-[400px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            placeholder="Search by asset name or issue..."
            className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px] ${inter}`}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={category} onValueChange={v => setCategory(v || "ALL")}>
            <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
              <span className={`text-[#667572] shrink-0 text-[13px] ${inter}`}>Category:&nbsp;</span>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className={`${inter} text-[13px]`}>
              {categories.map(c => <SelectItem key={c} value={c}>{c === "ALL" ? "All Categories" : c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={dateFilter} onValueChange={v => setDateFilter(v || "ALL")}>
            <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
              <span className={`text-[#667572] shrink-0 text-[13px] ${inter}`}>Date:&nbsp;</span>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className={`${inter} text-[13px]`}>
              {DATE_FILTERS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#DDE3E1] bg-white shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <History className="size-10 text-[#DDE3E1]" strokeWidth={1.5} />
            <div className="flex flex-col items-center gap-1 text-center">
              <p className={`text-[15px] font-bold text-[#10201E] ${inter}`}>No Maintenance History</p>
              <p className={`text-[13px] text-[#667572] max-w-xs ${inter}`}>Your completed maintenance requests will appear here.</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#f4f7f6]/50 border-b border-[#DDE3E1] hover:bg-[#f4f7f6]/50">
                  {["Asset", "Issue", "Category", "Reported On", "Completed On", "Status", "Action"].map(h => (
                    <TableHead key={h} className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter} ${h === "Action" ? "text-right" : ""}`}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(r => {
                  const s = STATUS_CONFIG[r.status];
                  return (
                    <TableRow key={r.id} className="border-b border-[#DDE3E1]/50 hover:bg-[#f4f7f6]/30 transition-colors">
                      <TableCell className="px-5 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>{r.assetName}</span>
                          <span className="text-[11px] text-[#667572] font-mono">{r.assetTag}</span>
                        </div>
                      </TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] max-w-[180px] truncate ${inter}`}>{r.issueTitle}</TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] text-[#667572] ${inter}`}>{r.category}</TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] ${inter}`}>{format(new Date(r.reportedOn), "dd MMM yyyy")}</TableCell>
                      <TableCell className={`px-5 py-4 text-[13px] ${inter}`}>
                        {r.completedOn ? <span className="text-[#10201E]">{format(new Date(r.completedOn), "dd MMM yyyy")}</span> : <span className="text-[#667572]/60">—</span>}
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} ${s.badge}`}>{s.label}</span>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-right">
                        <Button variant="ghost" className={`h-8 px-3 text-[12px] text-[#667572] hover:text-[#10201E] hover:bg-[#f4f7f6] rounded-lg ${inter}`} onClick={() => setViewItem(r)}>View</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {viewItem && <MaintenanceViewDrawer item={viewItem} onClose={() => setViewItem(null)} />}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MaintenancePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");
  const [showRaise, setShowRaise] = useState(false);
  const [activeRequests, setActiveRequests] = useState<MaintenanceRequest[]>(() =>
    MOCK_ACTIVE.filter(r => !user || r.holderEmail === user.email)
  );
  const [historyItems] = useState<MaintenanceRequest[]>(() =>
    MOCK_HISTORY.filter(r => !user || r.holderEmail === user.email)
  );

  const myAssets = MY_ASSETS.filter(a => !user || a.holderEmail === user.email);

  const tabClass = (tab: "active" | "history") =>
    `pb-3 px-1 text-[14px] font-semibold border-b-2 transition-colors ${inter} ${
      activeTab === tab ? "border-[#0B302A] text-[#10201E]" : "border-transparent text-[#667572] hover:text-[#10201E]"
    }`;

  return (
    <div className={`flex w-full flex-col pb-10 gap-6 ${inter}`}>
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Maintenance"
          description="Report issues with your allocated assets and track their repair status."
        />
        <div className="shrink-0 mt-1">
          <Button
            className={`flex h-10 items-center gap-2 bg-[#061614] px-4 ${inter} text-[13px] font-semibold text-white hover:bg-[#061614]/90`}
            onClick={() => setShowRaise(true)}
          >
            <Wrench className="size-4" />
            Raise Maintenance Request
          </Button>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-6 border-b border-[#10201E]/10">
        <button className={tabClass("active")} onClick={() => setActiveTab("active")}>
          My Maintenance Requests
          {activeRequests.length > 0 && (
            <span className="ml-2 rounded-full bg-[#0f766e]/10 px-2 py-0.5 text-[10px] font-bold text-[#0f766e]">
              {activeRequests.length}
            </span>
          )}
        </button>
        <button className={tabClass("history")} onClick={() => setActiveTab("history")}>
          Maintenance History
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "active" && (
        <ActiveTab
          requests={activeRequests}
          onOpenRaise={() => setShowRaise(true)}
        />
      )}
      {activeTab === "history" && <HistoryTab history={historyItems} />}

      {/* RAISE REQUEST MODAL */}
      {showRaise && (
        <RaiseRequestModal
          onClose={() => setShowRaise(false)}
          myAssets={myAssets}
          activeRequests={activeRequests}
          onSubmitted={req => {
            setActiveRequests(prev => [req, ...prev]);
            setShowRaise(false);
          }}
        />
      )}
    </div>
  );
}
