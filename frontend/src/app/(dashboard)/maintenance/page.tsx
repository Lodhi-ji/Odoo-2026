"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockMaintenance } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function MaintenancePage() {
  return (
    <div>
      <PageHeader
        title="Maintenance"
        description="Raise issues, approve repairs, and sync asset status automatically."
      />

      <section className="mb-8 grid gap-4 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm md:grid-cols-2">
        <div className="space-y-2">
          <Label>Asset</Label>
          <Input placeholder="AF-0002" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="space-y-2">
          <Label>Priority</Label>
          <Input defaultValue="MEDIUM" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>Issue</Label>
          <Textarea placeholder="Describe the problem…" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="space-y-2">
          <Label>Photo</Label>
          <Input type="file" accept="image/*" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="flex items-end">
          <button type="button" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
            Raise request
          </button>
        </div>
      </section>

      <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead>Asset</TableHead>
              <TableHead>Issue</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockMaintenance.map((m) => (
              <TableRow key={m.tag + m.issue}>
                <TableCell className="font-mono text-xs">{m.tag}</TableCell>
                <TableCell className="font-medium">{m.issue}</TableCell>
                <TableCell>
                  <StatusBadge value={m.priority} />
                </TableCell>
                <TableCell>
                  <StatusBadge value={m.status} />
                </TableCell>
                <TableCell className="space-x-2">
                  {m.status === "PENDING" ? (
                    <>
                      <button type="button" className={cn(buttonVariants({ size: "sm" }), "bg-[#0c1f24]")}>
                        Approve
                      </button>
                      <button type="button" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                        Reject
                      </button>
                    </>
                  ) : (
                    <button type="button" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                      Resolve
                    </button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
