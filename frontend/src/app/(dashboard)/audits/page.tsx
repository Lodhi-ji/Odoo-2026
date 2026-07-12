"use client";

import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockAssets } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function AuditsPage() {
  return (
    <div>
      <PageHeader
        title="Audits"
        description="Run verification cycles. Missing → Lost. Damaged → Under maintenance."
      />

      <section className="mb-8 grid gap-4 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2 lg:col-span-2">
          <Label>Cycle title</Label>
          <Input defaultValue="Q3 Floor 2 physical count" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="space-y-2">
          <Label>Department</Label>
          <Input defaultValue="Engineering" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="flex items-end">
          <button type="button" className={cn(buttonVariants(), "w-full bg-[#0c1f24]")}>
            Create cycle
          </button>
        </div>
      </section>

      <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
        <div className="border-b px-5 py-3 text-sm font-medium">Verify assets in scope</div>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead>Tag</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Expected location</TableHead>
              <TableHead>Mark</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockAssets.slice(0, 4).map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-mono text-xs">{a.tag}</TableCell>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell>{a.location}</TableCell>
                <TableCell className="space-x-1">
                  <button type="button" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                    Verified
                  </button>
                  <button type="button" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                    Missing
                  </button>
                  <button type="button" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                    Damaged
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="border-t p-4">
          <button type="button" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
            Close cycle & generate discrepancy report
          </button>
        </div>
      </div>
    </div>
  );
}
