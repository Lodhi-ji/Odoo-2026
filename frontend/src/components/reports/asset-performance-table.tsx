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

type UtilizationRow = {
  assetId: string;
  assetTag: string;
  name: string;
  category: string;
  status: string;
  usageScore: number;
  idle: boolean;
  maintenanceCount: number;
};

type MaintRow = {
  assetId: string;
  assetTag: string;
  name: string;
  category: string;
  count: number;
};

export function AssetPerformanceTable({
  utilization = [],
  maintenance = [],
}: {
  utilization?: UtilizationRow[];
  maintenance?: MaintRow[];
}) {
  const utilized = [...utilization]
    .sort((a, b) => b.usageScore - a.usageScore)
    .slice(0, 8)
    .map((u) => ({
      id: u.assetId,
      name: u.name,
      category: u.category,
      department: u.status,
      value: String(u.usageScore),
    }));

  const idle = [...utilization]
    .filter((u) => u.idle || u.usageScore === 0)
    .slice(0, 8)
    .map((u) => ({
      id: u.assetId,
      name: u.name,
      category: u.category,
      department: u.status,
      value: String(u.usageScore),
    }));

  const maintained = (maintenance.length
    ? maintenance
    : utilization
        .filter((u) => u.maintenanceCount > 0)
        .map((u) => ({
          assetId: u.assetId,
          name: u.name,
          category: u.category,
          count: u.maintenanceCount,
          assetTag: u.assetTag,
        }))
  )
    .slice(0, 8)
    .map((m) => ({
      id: m.assetId,
      name: m.name,
      category: m.category,
      department: "—",
      value: String(m.count),
    }));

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
          <DataTable data={utilized} valueLabel="Usage score" />
        </TabsContent>
        <TabsContent value="idle" className="mt-0 outline-none">
          <DataTable data={idle} valueLabel="Usage score" />
        </TabsContent>
        <TabsContent value="maintained" className="mt-0 outline-none">
          <DataTable data={maintained} valueLabel="Requests" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DataTable({ data, valueLabel }: { data: Record<string, any>[], valueLabel: string }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#10201E]/10 bg-white shadow-none">
      <Table className="w-full">
        <TableHeader>
          <TableRow className="h-10 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
            <TableHead className="w-[60px] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Rank</TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Category</TableHead>
            <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
            <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">{valueLabel}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-16 text-center text-sm text-[#667572]">
                No data
              </TableCell>
            </TableRow>
          ) : (
            data.map((row, i) => (
              <TableRow key={row.id} className="h-12 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                <TableCell className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#667572]">
                  {String(i + 1).padStart(2, '0')}
                </TableCell>
                <TableCell className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">
                  {row.name}
                </TableCell>
                <TableCell className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{row.category}</TableCell>
                <TableCell className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{row.department}</TableCell>
                <TableCell className="text-right font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]">
                  {row.value}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
