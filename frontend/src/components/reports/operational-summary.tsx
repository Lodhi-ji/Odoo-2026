import { cn } from "@/lib/utils";

type Slice = { name: string; value: number; color: string };

const COLOR_CLASS: Record<string, string> = {
  "#14b8a6": "bg-[#14b8a6]",
  "#0f766e": "bg-[#0f766e]",
  "#f59e0b": "bg-[#f59e0b]",
  "#ef4444": "bg-[#ef4444]",
  "#94a3b8": "bg-[#94a3b8]",
  "#64748b": "bg-[#64748b]",
};

export function OperationalSummary({
  data = [],
  total = 0,
}: {
  data?: Slice[];
  total?: number;
}) {
  const rows = data.map((d) => ({
    label: d.name.toUpperCase(),
    count: d.value,
    pct: total > 0 ? Math.round((d.value / total) * 100) : 0,
    color: COLOR_CLASS[d.color] ?? "bg-[#0f766e]",
  }));

  if (rows.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-[#667572]">
        No operational data
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pt-2">
      {rows.map((item) => (
        <div key={item.label} className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">
              {item.label}
            </span>
            <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">
              {item.count} <span className="font-normal text-[#667572]">Assets</span>
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex h-2 flex-1 gap-0.5 overflow-hidden rounded-full">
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
            <span className="w-8 shrink-0 text-right font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#667572]">
              {item.pct}%
            </span>
          </div>
        </div>
      ))}
      
      <div className="mt-4 flex items-center justify-between rounded-xl bg-[#f4f7f6]/50 p-4 border border-[#10201E]/5">
        <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">
          TOTAL REGISTERED ASSETS
        </span>
        <span className="font-[family-name:var(--font-inter)] text-lg font-bold text-[#10201E]">
          {total}
        </span>
      </div>
    </div>
  );
}
