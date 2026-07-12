import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  trend: "up" | "down" | "neutral";
  trendValue: string;
  comparisonText: string;
  isNegativeTrend?: boolean; // If true, up is red, down is green. Otherwise, up is green, down is red.
}

export function KpiCard({ label, value, trend, trendValue, comparisonText, isNegativeTrend = false }: KpiCardProps) {
  const isPositive = trend === "up" ? !isNegativeTrend : isNegativeTrend;
  
  return (
    <div className="flex flex-col justify-center rounded-[14px] border border-[#10201E]/10 bg-white p-5 shadow-none relative overflow-hidden">
      <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667572]">
        {label}
      </p>
      
      <div className="mt-3 flex items-end gap-3">
        <p className="font-[family-name:var(--font-inter)] text-[32px] font-semibold tracking-tight text-[#10201E] leading-none">
          {value}
        </p>
        <div className={cn(
          "flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[12px] font-medium font-[family-name:var(--font-inter)] mb-1",
          trend === "neutral" ? "bg-slate-100 text-slate-600" :
          isPositive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
        )}>
          {trend === "up" && <ArrowUpRight className="size-3" />}
          {trend === "down" && <ArrowDownRight className="size-3" />}
          {trendValue}
        </div>
      </div>

      <p className="mt-2 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
        {comparisonText}
      </p>
    </div>
  );
}
