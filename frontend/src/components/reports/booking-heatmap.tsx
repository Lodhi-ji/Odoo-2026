/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const hours = ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17"];

// Mock intensity data (0-4 scale)
const data = [
  [1, 1, 2, 3, 2, 0, 2, 3, 2, 0], // Monday
  [0, 2, 3, 4, 3, 1, 1, 2, 3, 2], // Tuesday
  [2, 3, 4, 4, 3, 0, 2, 3, 4, 2], // Wednesday
  [1, 2, 3, 2, 0, 2, 3, 4, 3, 1], // Thursday
  [2, 3, 4, 3, 2, 1, 2, 3, 1, 0], // Friday
];

const getIntensityClass = (value: number) => {
  switch (value) {
    case 0: return "bg-[#f4f7f6]"; // Very Low / None
    case 1: return "bg-[#ccfbf1]"; // Low (teal-100)
    case 2: return "bg-[#5eead4]"; // Medium (teal-300)
    case 3: return "bg-[#14b8a6]"; // High (teal-500)
    case 4: return "bg-[#0f766e]"; // Very High (teal-700)
    default: return "bg-[#f4f7f6]";
  }
};

const getIntensityInfo = (value: number) => {
  switch (value) {
    case 0: return { count: 0, cap: 0 };
    case 1: return { count: 4, cap: 15 };
    case 2: return { count: 8, cap: 45 };
    case 3: return { count: 12, cap: 70 };
    case 4: return { count: 16, cap: 95 };
    default: return { count: 0, cap: 0 };
  }
};

export function BookingHeatmap() {
  const [hoveredCell, setHoveredCell] = useState<{day: string, hour: string, value: number} | null>(null);

  return (
    <div className="flex flex-col">
      <div className="w-full overflow-x-auto pb-4">
        <div className="min-w-[600px]">
          {/* Header row (hours) */}
          <div className="flex mb-2">
            <div className="w-24 shrink-0" />
            <div className="flex flex-1 justify-between gap-1">
              {hours.map(hour => (
                <div key={hour} className="flex-1 text-center font-[family-name:var(--font-jakarta)] text-[11px] font-semibold text-[#667572]">
                  {hour}:00
                </div>
              ))}
            </div>
          </div>

          {/* Grid rows */}
          <div className="flex flex-col gap-1">
            {days.map((day, dayIdx) => (
              <div key={day} className="flex items-center">
                <div className="w-24 shrink-0 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                  {day}
                </div>
                <div className="flex flex-1 justify-between gap-1">
                  {data[dayIdx].map((val, hourIdx) => (
                    <div 
                      key={`${day}-${hourIdx}`} 
                      className={cn(
                        "flex-1 h-10 rounded-md transition-all duration-200 cursor-pointer border border-transparent hover:border-[#10201E]/20 hover:scale-105 relative group",
                        getIntensityClass(val)
                      )}
                      onMouseEnter={() => setHoveredCell({ day, hour: hours[hourIdx], value: val })}
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      {/* CSS-only Tooltip alternative for simpler interactions, although React state is also fine */}
                      <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                        <div className="w-max rounded-xl border border-[#10201E]/10 bg-white p-3 shadow-md text-left">
                          <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572] mb-1">
                            {day}
                          </p>
                          <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">
                            {hours[hourIdx]}:00 – {String(Number(hours[hourIdx])+1).padStart(2, '0')}:00
                          </p>
                          <div className="mt-2 flex gap-4">
                            <div className="flex flex-col">
                              <span className="font-[family-name:var(--font-inter)] text-[14px] font-bold text-[#10201E]">{getIntensityInfo(val).count}</span>
                              <span className="font-[family-name:var(--font-inter)] text-[11px] text-[#667572]">Bookings</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-[family-name:var(--font-inter)] text-[14px] font-bold text-[#10201E]">{getIntensityInfo(val).cap}%</span>
                              <span className="font-[family-name:var(--font-inter)] text-[11px] text-[#667572]">Capacity</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-3 self-end">
        <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-semibold uppercase tracking-widest text-[#667572]">Low</span>
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map(val => (
            <div key={val} className={cn("size-3 rounded-sm", getIntensityClass(val))} />
          ))}
        </div>
        <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-semibold uppercase tracking-widest text-[#667572]">High</span>
      </div>
    </div>
  );
}
