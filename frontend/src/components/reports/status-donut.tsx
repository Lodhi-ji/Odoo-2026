/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { name: "Available", value: 84, color: "#14b8a6" },
  { name: "Allocated", value: 128, color: "#0f766e" },
  { name: "Maintenance", value: 29, color: "#f59e0b" },
  { name: "Lost", value: 7, color: "#ef4444" },
];

const CustomTooltip = ({ active, payload }: { active?: boolean, payload?: any[], label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-[#10201E]/10 bg-white px-3 py-2 shadow-sm flex items-center gap-2">
        <div className="size-2 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
        <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
          {payload[0].name}: {payload[0].value}
        </span>
      </div>
    );
  }
  return null;
};

export function StatusDonut() {
  return (
    <div className="flex h-[300px] w-full flex-col sm:flex-row items-center justify-center gap-8">
      <div className="relative h-[200px] w-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-semibold uppercase tracking-wider text-[#667572]">Total</span>
          <span className="font-[family-name:var(--font-inter)] text-2xl font-bold text-[#10201E]">248</span>
        </div>
      </div>
      
      <div className="flex flex-col gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-3">
            <div className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
            <div className="flex w-32 justify-between">
              <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{item.name}</span>
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">{item.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
