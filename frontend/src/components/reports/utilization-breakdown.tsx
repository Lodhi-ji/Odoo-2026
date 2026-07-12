"use client";

import { cn } from "@/lib/utils";

type Row = { name: string; pct: number; color: string };

export function UtilizationBreakdown({ data = [] }: { data?: Row[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-[#667572]">
        No utilization breakdown
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pt-2">
      {data.map((item) => (
        <div key={item.name} className="flex flex-col gap-2">
          <div className="flex justify-between items-end">
            <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">{item.name}</span>
            <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#667572]">{item.pct}% Utilized</span>
          </div>
          
          <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-sm">
            {Array.from({ length: 20 }).map((_, i) => {
              const threshold = (i + 1) * 5;
              const isFilled = item.pct >= threshold || (item.pct > threshold - 5 && item.pct < threshold);
              return (
                <div 
                  key={i} 
                  className={cn("h-full flex-1", isFilled ? item.color : "bg-[#f4f7f6]")} 
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
