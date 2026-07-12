"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const hours = ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17"];

type Cell = { day: number; hour: number; count: number };

const getIntensityClass = (level: number) => {
  switch (level) {
    case 0: return "bg-[#f4f7f6]";
    case 1: return "bg-[#ccfbf1]";
    case 2: return "bg-[#5eead4]";
    case 3: return "bg-[#14b8a6]";
    case 4: return "bg-[#0f766e]";
    default: return "bg-[#f4f7f6]";
  }
};

export function BookingHeatmap({ cells = [] }: { cells?: Cell[] }) {
  const [hoveredCell, setHoveredCell] = useState<{ day: string; hour: string; count: number } | null>(null);

  const { grid, max } = useMemo(() => {
    const map = new Map<string, number>();
    let maxCount = 0;
    for (const c of cells) {
      if (c.hour < 8 || c.hour > 17) continue;
      // API uses 0=Sun; display Mon-Fri as business days, but keep Sun-Sat for accuracy
      map.set(`${c.day}-${c.hour}`, c.count);
      if (c.count > maxCount) maxCount = c.count;
    }
    const displayDays = [1, 2, 3, 4, 5]; // Mon-Fri
    const rows = displayDays.map((day) =>
      hours.map((h) => map.get(`${day}-${Number(h)}`) ?? 0),
    );
    return { grid: rows, max: maxCount || 1 };
  }, [cells]);

  const toLevel = (count: number) => {
    if (count <= 0) return 0;
    const ratio = count / max;
    if (ratio <= 0.25) return 1;
    if (ratio <= 0.5) return 2;
    if (ratio <= 0.75) return 3;
    return 4;
  };

  const displayDayLabels = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  return (
    <div className="flex flex-col">
      <div className="w-full overflow-x-auto pb-4">
        <div className="min-w-[600px]">
          <div className="flex mb-2">
            <div className="w-24 shrink-0" />
            <div className="flex flex-1 justify-between gap-1">
              {hours.map((hour) => (
                <div key={hour} className="flex-1 text-center font-[family-name:var(--font-jakarta)] text-[11px] font-semibold text-[#667572]">
                  {hour}:00
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {displayDayLabels.map((day, dayIdx) => (
              <div key={day} className="flex items-center">
                <div className="w-24 shrink-0 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                  {day}
                </div>
                <div className="flex flex-1 justify-between gap-1">
                  {(grid[dayIdx] ?? []).map((count, hourIdx) => {
                    const level = toLevel(count);
                    return (
                      <div
                        key={`${day}-${hourIdx}`}
                        className={cn(
                          "flex-1 h-10 rounded-md transition-all duration-200 cursor-pointer border border-transparent hover:border-[#10201E]/20 hover:scale-105 relative group",
                          getIntensityClass(level),
                        )}
                        onMouseEnter={() =>
                          setHoveredCell({ day, hour: hours[hourIdx]!, count })
                        }
                        onMouseLeave={() => setHoveredCell(null)}
                      >
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                          <div className="w-max rounded-xl border border-[#10201E]/10 bg-white p-3 shadow-md text-left">
                            <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572] mb-1">
                              {day}
                            </p>
                            <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">
                              {hours[hourIdx]}:00
                            </p>
                            <div className="mt-2">
                              <span className="font-[family-name:var(--font-inter)] text-[14px] font-bold text-[#10201E]">{count}</span>
                              <span className="ml-1 font-[family-name:var(--font-inter)] text-[11px] text-[#667572]">bookings</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 self-end">
        <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-semibold uppercase tracking-widest text-[#667572]">Low</span>
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((val) => (
            <div key={val} className={cn("size-3 rounded-sm", getIntensityClass(val))} />
          ))}
        </div>
        <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-semibold uppercase tracking-widest text-[#667572]">High</span>
        {hoveredCell ? (
          <span className="ml-2 text-[11px] text-[#667572]">
            {hoveredCell.day} {hoveredCell.hour}:00 · {hoveredCell.count}
          </span>
        ) : null}
      </div>
    </div>
  );
}
