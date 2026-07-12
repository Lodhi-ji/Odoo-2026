"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockDepartments, mockEmployees } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function OrgPage() {
  return (
    <div>
      <PageHeader
        title="Organization"
        description="Admin master data — departments, categories, and the only place roles are promoted."
      />

      <Tabs defaultValue="departments">
        <TabsList className="bg-white">
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
        </TabsList>

        <TabsContent value="departments" className="mt-6 space-y-4">
          <div className="grid gap-3 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm md:grid-cols-3">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input placeholder="Engineering" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="space-y-2">
              <Label>Parent</Label>
              <Input placeholder="Optional" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="flex items-end">
              <button type="button" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
                Add department
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead>Name</TableHead>
                  <TableHead>Head</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockDepartments.map((d) => (
                  <TableRow key={d.name}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell>{d.head}</TableCell>
                    <TableCell>{d.parent}</TableCell>
                    <TableCell>
                      <StatusBadge value={d.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="mt-6 space-y-4">
          <div className="grid gap-3 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm md:grid-cols-3">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input placeholder="Electronics" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Laptops, phones…" className="bg-[#eef3f1] border-0" />
            </div>
            <div className="flex items-end">
              <button type="button" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
                Add category
              </button>
            </div>
          </div>
          <ul className="grid gap-2 sm:grid-cols-3">
            {["Electronics", "Furniture", "Rooms & Vehicles"].map((c) => (
              <li
                key={c}
                className="rounded-xl border border-teal-900/8 bg-white px-4 py-3 text-sm font-medium shadow-sm"
              >
                {c}
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="employees" className="mt-6">
          <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockEmployees.map((e) => (
                  <TableRow key={e.email}>
                    <TableCell className="font-medium">{e.name}</TableCell>
                    <TableCell className="text-slate-600">{e.email}</TableCell>
                    <TableCell>{e.dept}</TableCell>
                    <TableCell>
                      <StatusBadge value={e.role} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={e.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
