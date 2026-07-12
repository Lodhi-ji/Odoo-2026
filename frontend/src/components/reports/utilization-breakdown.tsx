"use client";

import { cn } from "@/lib/utils";

const data = [
  { name: "ROOMS", pct: 78, color: "bg-[#0f766e]" },
  { name: "VEHICLES", pct: 56, color: "bg-[#0B302A]" },
  { name: "EQUIPMENT", pct: 68, color: "bg-[#14b8a6]" },
];

export function UtilizationBreakdown() {
  return (
    <div className="flex flex-col gap-5 pt-2">
      {data.map((item) => (
        <div key={item.name} className="flex flex-col gap-2">
          <div className="flex justify-between items-end">
            <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">{item.name}</span>
            <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#667572]">{item.pct}% Utilized</span>
          </div>
          
          <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-sm">
            {/* We divide the bar into 20 blocks (5% each) for the blocky look requested in the spec */}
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
