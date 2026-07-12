"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockAllocations, mockTransfers } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function AllocationsPage() {
  return (
    <div>
      <PageHeader
        title="Allocations"
        description="Who holds what. Block double allocation, request transfers, mark returns."
      />

      <Tabs defaultValue="list">
        <TabsList className="bg-white">
          <TabsTrigger value="list">Active</TabsTrigger>
          <TabsTrigger value="allocate">Allocate</TabsTrigger>
          <TabsTrigger value="transfers">Transfers</TabsTrigger>
          <TabsTrigger value="return">Return</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead>Asset</TableHead>
                  <TableHead>Holder</TableHead>
                  <TableHead>Allocated</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Flag</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockAllocations.map((a) => (
                  <TableRow key={a.tag} className={a.overdue ? "bg-rose-50/50" : undefined}>
                    <TableCell className="font-mono text-xs">{a.tag}</TableCell>
                    <TableCell className="font-medium">{a.holder}</TableCell>
                    <TableCell>{a.allocated}</TableCell>
                    <TableCell>{a.due}</TableCell>
                    <TableCell>
                      {a.overdue ? (
                        <StatusBadge value="OVERDUE" />
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="allocate" className="mt-6">
          <div className="grid max-w-2xl gap-4 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm md:grid-cols-2">
            <div className="space-y-2">
              <Label>Asset tag / ID</Label>
              <Input placeholder="AF-0002" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="space-y-2">
              <Label>Employee</Label>
              <Input placeholder="Raj Patel" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="space-y-2">
              <Label>Expected return</Label>
              <Input type="date" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="flex items-end">
              <button type="button" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
                Allocate
              </button>
            </div>
            <p className="md:col-span-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              If already held: show “Currently held by Priya” + Transfer request.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="transfers" className="mt-6 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead>Asset</TableHead>
                  <TableHead>From → To</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTransfers.map((t) => (
                  <TableRow key={t.tag}>
                    <TableCell className="font-mono text-xs">{t.tag}</TableCell>
                    <TableCell>
                      {t.from} → {t.to}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={t.status} />
                    </TableCell>
                    <TableCell className="space-x-2">
                      <button type="button" className={cn(buttonVariants({ size: "sm" }), "bg-[#0c1f24]")}>
                        Approve
                      </button>
                      <button type="button" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                        Reject
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="return" className="mt-6">
          <div className="grid max-w-lg gap-4 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm">
            <div className="space-y-2">
              <Label>Asset / allocation</Label>
              <Input placeholder="AF-0114" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="space-y-2">
              <Label>Condition notes</Label>
              <Textarea placeholder="Scratches on lid, battery OK…" className="bg-[#eef3f1] border-0" />
            </div>
            <button type="button" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
              Mark returned
            </button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
