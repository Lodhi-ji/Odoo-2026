/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const utilizedData = [
  { id: 1, name: "Conference Room B2", category: "Resource", department: "Operations", value: "92%", trend: "up", trendVal: "8%" },
  { id: 2, name: "MacBook Pro 14\"", category: "Electronics", department: "Engineering", value: "87%", trend: "up", trendVal: "4%" },
  { id: 3, name: "Company Vehicle 02", category: "Vehicle", department: "Operations", value: "81%", trend: "down", trendVal: "2%" },
  { id: 4, name: "Projector A1", category: "Equipment", department: "Facilities", value: "79%", trend: "up", trendVal: "1%" },
];

const idleData = [
  { id: 1, name: "Spare Monitor 27\"", category: "Electronics", department: "Engineering", value: "4%", trend: "neutral", trendVal: "0%" },
  { id: 2, name: "Storage Room C", category: "Resource", department: "Facilities", value: "8%", trend: "down", trendVal: "3%" },
  { id: 3, name: "Standing Desk #4", category: "Furniture", department: "HR", value: "11%", trend: "neutral", trendVal: "0%" },
  { id: 4, name: "Backup Generator", category: "Equipment", department: "Operations", value: "12%", trend: "up", trendVal: "2%" },
];

const maintainedData = [
  { id: 1, name: "Company Vehicle 04", category: "Vehicle", department: "Operations", value: "14", trend: "up", trendVal: "3" },
  { id: 2, name: "HVAC Unit East", category: "Equipment", department: "Facilities", value: "8", trend: "up", trendVal: "1" },
  { id: 3, name: "3D Printer Pro", category: "Electronics", department: "Engineering", value: "7", trend: "down", trendVal: "2" },
  { id: 4, name: "Espresso Machine", category: "Equipment", department: "HR", value: "6", trend: "neutral", trendVal: "0" },
];

export function AssetPerformanceTable() {
  return (
    <div className="w-full">
      <Tabs defaultValue="utilized" className="flex w-full flex-col">
        <div className="mb-4 flex items-center justify-between border-b border-[#10201E]/10">
          <TabsList className="h-10 justify-start rounded-none bg-transparent p-0">
            <TabsTrigger 
              value="utilized" 
              className="relative h-10 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-2 pt-2 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Most Utilized
            </TabsTrigger>
            <TabsTrigger 
              value="idle" 
              className="relative h-10 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-2 pt-2 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Most Idle
            </TabsTrigger>
            <TabsTrigger 
              value="maintained" 
              className="relative h-10 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-2 pt-2 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0B302A] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Most Maintained
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="utilized" className="mt-0 outline-none">
          <DataTable data={utilizedData} valueLabel="Utilization" />
        </TabsContent>
        <TabsContent value="idle" className="mt-0 outline-none">
          <DataTable data={idleData} valueLabel="Utilization" invertTrend />
        </TabsContent>
        <TabsContent value="maintained" className="mt-0 outline-none">
          <DataTable data={maintainedData} valueLabel="Requests" invertTrend />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DataTable({ data, valueLabel, invertTrend = false }: { data: Record<string, any>[], valueLabel: string, invertTrend?: boolean }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#10201E]/10 bg-white shadow-none">
      <Table className="w-full">
        <TableHeader>
          <TableRow className="h-10 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
            <TableHead className="w-[60px] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Rank</TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Category</TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Department</TableHead>
            <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">{valueLabel}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, i) => (
            <TableRow key={row.id} className="h-12 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
              <TableCell className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#667572]">
                {String(i + 1).padStart(2, '0')}
              </TableCell>
              <TableCell className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                {row.name}
              </TableCell>
              <TableCell className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{row.category}</TableCell>
              <TableCell className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{row.department}</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">{row.value}</span>
                  <div className={cn(
                    "flex items-center gap-0.5 text-[11px] font-medium font-[family-name:var(--font-inter)]",
                    row.trend === "neutral" ? "text-slate-400" :
                    (row.trend === "up" ? !invertTrend : invertTrend) ? "text-green-600" : "text-red-600"
                  )}>
                    {row.trend === "up" && <ArrowUpRight className="size-3" />}
                    {row.trend === "down" && <ArrowDownRight className="size-3" />}
                    {row.trend === "neutral" && <Minus className="size-3" />}
                  </div>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
