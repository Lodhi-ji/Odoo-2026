/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type Row = { category: string; count: number };

const CustomTooltip = ({ active, payload, label }: { active?: boolean, payload?: any[], label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-[#10201E]/10 bg-white px-3 py-2 shadow-sm flex flex-col gap-1">
        <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">{label}</span>
        <span className="font-[family-name:var(--font-inter)] text-[14px] font-bold text-[#10201E]">
          {payload[0].value} <span className="font-normal text-[#667572]">Requests</span>
        </span>
      </div>
    );
  }
  return null;
};

export function MaintenanceCategoryChart({ data = [] }: { data?: Row[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[250px] items-center justify-center text-sm text-[#667572]">
        No maintenance data
      </div>
    );
  }

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          data={data} 
          layout="vertical"
          margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
        >
          <XAxis type="number" hide />
          <YAxis 
            dataKey="category" 
            type="category" 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: "#10201E", fontSize: 13, fontFamily: "var(--font-inter)", fontWeight: 500 }}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f4f7f6' }} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={24} label={{ position: 'right', fill: '#667572', fontSize: 12, fontFamily: 'var(--font-inter)' }}>
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill="#f59e0b" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
