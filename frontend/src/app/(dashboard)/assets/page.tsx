"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

export default function AssetsPage() {
  return (
    <div>
      <PageHeader
        title="Assets"
        description="Register equipment, furniture, and shared resources. Search by tag, serial, or location."
      />

      <section className="mb-8 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate-700 uppercase">
          Register asset
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input placeholder="MacBook Pro 14" className="bg-[#eef3f1] border-0" />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Input placeholder="Electronics" className="bg-[#eef3f1] border-0" />
          </div>
          <div className="space-y-2">
            <Label>Serial number</Label>
            <Input placeholder="SN-001" className="bg-[#eef3f1] border-0" />
          </div>
          <div className="space-y-2">
            <Label>Location</Label>
            <Input placeholder="Floor 2" className="bg-[#eef3f1] border-0" />
          </div>
          <div className="space-y-2">
            <Label>Photo</Label>
            <Input type="file" accept="image/*" className="bg-[#eef3f1] border-0" />
          </div>
          <div className="flex items-end gap-3 pb-1">
            <div className="flex items-center gap-2">
              <Checkbox id="bookable" />
              <Label htmlFor="bookable">Shared / bookable</Label>
            </div>
          </div>
        </div>
        <button type="button" className={cn(buttonVariants(), "mt-4 bg-[#0c1f24]")}>
          Save asset
        </button>
      </section>

      <div className="mb-4 flex flex-wrap gap-2">
        <Input className="max-w-xs bg-white" placeholder="Search tag, name, serial…" />
        <Input className="max-w-[140px] bg-white" placeholder="Status" />
        <Input className="max-w-[140px] bg-white" placeholder="Location" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead>Tag</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Holder</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockAssets.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-mono text-xs">{a.tag}</TableCell>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell>{a.category}</TableCell>
                <TableCell>
                  <StatusBadge value={a.status} />
                </TableCell>
                <TableCell>{a.location}</TableCell>
                <TableCell>{a.holder ?? "—"}</TableCell>
                <TableCell>
                  <Link href={`/assets/${a.id}`} className="text-sm text-teal-800 underline">
                    Open
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
