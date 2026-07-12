/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const data = [
  { name: "Jan", maintenance: 12, allocations: 42 },
  { name: "Feb", maintenance: 18, allocations: 48 },
  { name: "Mar", maintenance: 14, allocations: 61 },
  { name: "Apr", maintenance: 24, allocations: 67 },
  { name: "May", maintenance: 19, allocations: 74 },
  { name: "Jun", maintenance: 22, allocations: 81 },
  { name: "Jul", maintenance: 16, allocations: 78 },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean, payload?: any[], label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-[#10201E]/10 bg-white p-3 shadow-sm min-w-[150px]">
        <p className="mb-2 font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#667572]">{label} 2026</p>
        <div className="flex flex-col gap-1.5">
          {payload.map((entry: any) => (
            <div key={entry.name} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572] capitalize">{entry.name}</span>
              </div>
              <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export function TrendsChart() {
  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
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
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }} />
          <Legend 
            iconType="circle" 
            wrapperStyle={{ fontSize: '13px', fontFamily: 'var(--font-inter)', paddingTop: '20px' }}
          />
          <Line 
            type="monotone" 
            dataKey="allocations" 
            name="Allocations"
            stroke="#0f766e" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#0f766e", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#0f766e", stroke: "#fff", strokeWidth: 2 }}
          />
          <Line 
            type="monotone" 
            dataKey="maintenance" 
            name="Maintenance"
            stroke="#f59e0b" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#f59e0b", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
