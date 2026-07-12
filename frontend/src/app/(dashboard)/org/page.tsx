"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, MoreHorizontal, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants, Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { mockDepartments, mockEmployees } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

// Mock Categories
const mockCategories = [
  { name: "Electronics", desc: "Computers, phones, accessories", assets: 142, status: "Active" },
  { name: "Furniture", desc: "Desks, chairs, cabinets", assets: 85, status: "Active" },
  { name: "Vehicles", desc: "Company cars and vans", assets: 4, status: "Active" },
  { name: "Laboratory", desc: "Specialized lab equipment", assets: 0, status: "Inactive" },
];

export default function OrgPage() {
  return (
    <div className="flex w-full flex-col">
      <PageHeader
        title="Organization"
        description="Manage departments, asset categories, employees, and organizational access."
      />

      <div className="mt-8">
        <Tabs defaultValue="departments" className="flex w-full flex-col">
          <TabsList className="flex h-12 w-full items-center justify-start gap-8 rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
            <TabsTrigger
              value="departments"
              className="relative flex h-full items-center rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none transition-colors hover:text-[#10201E] data-[state=active]:border-[#4DE3B1] data-[state=active]:font-semibold data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Departments
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="relative flex h-full items-center rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none transition-colors hover:text-[#10201E] data-[state=active]:border-[#4DE3B1] data-[state=active]:font-semibold data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Categories
            </TabsTrigger>
            <TabsTrigger
              value="employees"
              className="relative flex h-full items-center rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none transition-colors hover:text-[#10201E] data-[state=active]:border-[#4DE3B1] data-[state=active]:font-semibold data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Employees
            </TabsTrigger>
          </TabsList>

          {/* DEPARTMENTS TAB */}
          <TabsContent value="departments" className="mt-8 w-full outline-none">
            <div className="flex w-full flex-col">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-inter)] text-[24px] font-semibold text-[#10201E]">Departments</h2>
                  <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Create and manage organizational departments and reporting hierarchy.</p>
                </div>
                
                <Dialog>
                  <DialogTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
                    <Plus className="size-4" /> Add Department
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">Add Department</DialogTitle>
                      <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
                        Create a new department in the organization.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="name" className="font-[family-name:var(--font-inter)] text-[13px]">Department Name</Label>
                        <Input id="name" placeholder="Engineering" className="font-[family-name:var(--font-inter)]" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="head" className="font-[family-name:var(--font-inter)] text-[13px]">Department Head</Label>
                        <Input id="head" placeholder="Select employee" className="font-[family-name:var(--font-inter)]" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="parent" className="font-[family-name:var(--font-inter)] text-[13px]">Parent Department</Label>
                        <Input id="parent" placeholder="None" className="font-[family-name:var(--font-inter)]" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="status" className="font-[family-name:var(--font-inter)] text-[13px]">Status</Label>
                        <Input id="status" placeholder="Active" className="font-[family-name:var(--font-inter)]" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" className="font-[family-name:var(--font-inter)]">Cancel</Button>
                      <Button className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90">Create Department</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-[400px]">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                  <Input placeholder="Search departments..." className="h-11 border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
                </div>
                <Button variant="outline" className="h-11 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Status <span className="text-[10px]">▼</span>
                </Button>
              </div>

              <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                      <TableHead className="w-[20%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Department</TableHead>
                      <TableHead className="w-[20%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Department Head</TableHead>
                      <TableHead className="w-[20%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Parent</TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Employees</TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                      <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockDepartments.length > 0 ? (
                      mockDepartments.map((d) => (
                        <TableRow key={d.name} className="h-14 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">{d.name}</TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{d.head}</TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{d.parent}</TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">10</TableCell>
                          <TableCell>
                            <StatusBadge value={d.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Edit Department</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">Deactivate Department</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          <div className="flex flex-col items-center justify-center text-center">
                            <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No departments yet</p>
                            <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Create your first department to start organizing employees and assets.</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          {/* CATEGORIES TAB */}
          <TabsContent value="categories" className="mt-8 w-full outline-none">
            <div className="flex w-full flex-col">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-inter)] text-[24px] font-semibold text-[#10201E]">Asset Categories</h2>
                  <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Define and manage categories used to organize physical assets.</p>
                </div>
                
                <Dialog>
                  <DialogTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
                    <Plus className="size-4" /> Add Category
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">Add Category</DialogTitle>
                      <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
                        Create a new asset category.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="cat_name" className="font-[family-name:var(--font-inter)] text-[13px]">Category Name</Label>
                        <Input id="cat_name" placeholder="Electronics" className="font-[family-name:var(--font-inter)]" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="cat_desc" className="font-[family-name:var(--font-inter)] text-[13px]">Description</Label>
                        <Input id="cat_desc" placeholder="Computers and accessories" className="font-[family-name:var(--font-inter)]" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" className="font-[family-name:var(--font-inter)]">Cancel</Button>
                      <Button className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90">Create Category</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-[400px]">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                  <Input placeholder="Search categories..." className="h-11 border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
                </div>
                <Button variant="outline" className="h-11 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                  Status <span className="text-[10px]">▼</span>
                </Button>
              </div>

              <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                      <TableHead className="w-[25%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Category</TableHead>
                      <TableHead className="w-[35%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Description</TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Assets</TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                      <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockCategories.map((c) => (
                      <TableRow key={c.name} className="h-14 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">{c.name}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{c.desc}</TableCell>
                        <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{c.assets}</TableCell>
                        <TableCell>
                          <StatusBadge value={c.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem>Edit Category</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">Deactivate Category</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          {/* EMPLOYEES TAB */}
          <TabsContent value="employees" className="mt-8 w-full outline-none">
            <div className="flex w-full flex-col">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-inter)] text-[24px] font-semibold text-[#10201E]">Employee Directory</h2>
                  <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Manage employees, department assignments, roles, and account status.</p>
                </div>
                <Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90">
                  <Plus className="size-4" /> Add Employee
                </Button>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 w-full">
                <div className="relative flex-1 max-w-[400px]">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
                  <Input placeholder="Search employees..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto">
                  <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                    Department <span className="text-[10px]">▼</span>
                  </Button>
                  <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                    Role <span className="text-[10px]">▼</span>
                  </Button>
                  <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
                    Status <span className="text-[10px]">▼</span>
                  </Button>
                </div>
              </div>

              <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                      <TableHead className="w-[18%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Employee</TableHead>
                      <TableHead className="w-[25%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Email</TableHead>
                      <TableHead className="w-[18%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Department</TableHead>
                      <TableHead className="w-[17%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Role</TableHead>
                      <TableHead className="w-[12%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                      <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockEmployees.length > 0 ? (
                      mockEmployees.map((e) => (
                        <TableRow key={e.email} className="h-14 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                            <div className="flex items-center gap-3">
                              <div className="flex size-7 items-center justify-center rounded-full bg-[#E5F5F0] text-[11px] font-bold text-[#0B302A]">
                                {e.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              {e.name}
                            </div>
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{e.email}</TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{e.dept}</TableCell>
                          <TableCell>
                            <StatusBadge value={e.role} />
                          </TableCell>
                          <TableCell>
                            <StatusBadge value={e.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                                <DropdownMenuItem>View Profile</DropdownMenuItem>
                                <DropdownMenuItem>Change Department</DropdownMenuItem>
                                <DropdownMenuItem>Change Role</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">Deactivate Employee</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          <div className="flex flex-col items-center justify-center text-center">
                            <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No employees found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
