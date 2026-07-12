/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { name: "Jan", utilization: 58, allocated: 96 },
  { name: "Feb", utilization: 63, allocated: 104 },
  { name: "Mar", utilization: 61, allocated: 101 },
  { name: "Apr", utilization: 69, allocated: 114 },
  { name: "May", utilization: 72, allocated: 119 },
  { name: "Jun", utilization: 78, allocated: 129 },
  { name: "Jul", utilization: 74, allocated: 128 },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean, payload?: any[], label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-[#10201E]/10 bg-white p-3 shadow-sm">
        <p className="mb-2 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">{label} 2026</p>
        <div className="flex flex-col gap-1">
          <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">
            Utilization: <span className="font-semibold">{payload[0].value}%</span>
          </p>
          <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
            {payload[0].payload.allocated} allocated assets
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export function UtilizationChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorUtilization" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0B302A" stopOpacity={0.1} />
              <stop offset="95%" stopColor="#0B302A" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#64748b", fontSize: 12, fontFamily: "var(--font-jakarta)" }} 
            dy={10} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#64748b", fontSize: 12, fontFamily: "var(--font-jakarta)" }} 
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="utilization" 
            stroke="#0B302A" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorUtilization)" 
            activeDot={{ r: 4, fill: "#0B302A", stroke: "#fff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
