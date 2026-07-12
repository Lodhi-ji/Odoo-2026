import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  AVAILABLE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  ALLOCATED: "bg-sky-100 text-sky-800 border-sky-200",
  RESERVED: "bg-violet-100 text-violet-800 border-violet-200",
  UNDER_MAINTENANCE: "bg-amber-100 text-amber-900 border-amber-200",
  LOST: "bg-rose-100 text-rose-800 border-rose-200",
  RETIRED: "bg-slate-200 text-slate-700 border-slate-300",
  DISPOSED: "bg-slate-300 text-slate-800 border-slate-400",
  PENDING: "bg-amber-100 text-amber-900 border-amber-200",
  APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
  REQUESTED: "bg-sky-100 text-sky-800 border-sky-200",
  UPCOMING: "bg-sky-100 text-sky-800 border-sky-200",
  ONGOING: "bg-emerald-100 text-emerald-800 border-emerald-200",
  COMPLETED: "bg-slate-200 text-slate-700",
  CANCELLED: "bg-slate-100 text-slate-500",
  IN_PROGRESS: "bg-amber-100 text-amber-900 border-amber-200",
  HIGH: "bg-rose-100 text-rose-800",
  MEDIUM: "bg-amber-100 text-amber-900",
  LOW: "bg-slate-100 text-slate-700",
  CRITICAL: "bg-rose-200 text-rose-900",
  OVERDUE: "bg-rose-100 text-rose-800 border-rose-200",
  Active: "bg-[#e2f5ee] text-[#0B302A] border-[#4de3b1]/40",
  Inactive: "bg-[#f4f7f6] text-[#667572] border-[#10201e]/10",
  ADMIN: "bg-[#061614] text-white border-transparent",
  ASSET_MANAGER: "bg-[#0B302A] text-white border-transparent",
  DEPARTMENT_HEAD: "bg-[#10201E] text-white border-transparent",
  EMPLOYEE: "bg-[#f4f7f6] text-[#10201E] border-[#10201e]/10",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-md font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5", styles[value] ?? "bg-[#f4f7f6] text-[#667572]")}
    >
      {value.replaceAll("_", " ")}
    </Badge>
  );
}
