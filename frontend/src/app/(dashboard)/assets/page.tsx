/* eslint-disable react/no-unescaped-entities */

"use client";

import { Plus, Search, MoreHorizontal, UploadCloud } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mockAssets, mockKpis } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth";

export default function AssetsPage() {
  const { user } = useAuth();
  const isEmployee = user?.role === "EMPLOYEE";

  const displayedAssets = isEmployee 
    ? mockAssets.filter(a => a.holder === user.name)
    : mockAssets;

  const stats = [
    { label: "Total Assets", value: mockKpis.available + mockKpis.allocated + mockKpis.maintenanceToday },
    { label: "Available", value: mockKpis.available },
    { label: "Allocated", value: mockKpis.allocated },
    { label: "Maintenance", value: mockKpis.maintenanceToday },
  ];

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Assets"
          description="Register, track, and manage every physical asset across the organization."
        />
        
        <Sheet>
          <SheetTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
            <Plus className="size-4" /> Register Asset
          </SheetTrigger>
          <SheetContent className="flex flex-col sm:max-w-md w-full gap-0 p-0 border-l border-[#10201E]/10" side="right">
            <SheetHeader className="px-6 py-5 border-b border-[#10201E]/10 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">Register Asset</SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                Add a new physical asset to the organization's inventory.
              </SheetDescription>
            </SheetHeader>
            
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                
                <div className="flex flex-col gap-2">
                  <Label className="font-[family-name:var(--font-inter)] text-[13px]">Asset Image</Label>
                  <div className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#10201E]/15 bg-[#f4f7f6]/50 p-6 transition-colors hover:border-[#10201E]/30 hover:bg-[#f4f7f6]">
                    <UploadCloud className="mb-2 size-6 text-[#667572]" />
                    <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">Click to upload asset image</span>
                    <span className="mt-1 font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">PNG, JPG up to 5MB</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="name" className="font-[family-name:var(--font-inter)] text-[13px]">Asset Name *</Label>
                  <Input id="name" placeholder="MacBook Pro 14&quot;" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="category" className="font-[family-name:var(--font-inter)] text-[13px]">Category *</Label>
                  <div className="relative">
                    <Input id="category" placeholder="Electronics" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="serial" className="font-[family-name:var(--font-inter)] text-[13px]">Serial Number</Label>
                    <Input id="serial" placeholder="SN-001" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="condition" className="font-[family-name:var(--font-inter)] text-[13px]">Condition</Label>
                    <div className="relative">
                      <Input id="condition" placeholder="Good" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="department" className="font-[family-name:var(--font-inter)] text-[13px]">Department</Label>
                  <div className="relative">
                    <Input id="department" placeholder="Engineering" className="font-[family-name:var(--font-inter)] h-10 bg-white pr-10" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#667572]">▼</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="location" className="font-[family-name:var(--font-inter)] text-[13px]">Location *</Label>
                  <Input id="location" placeholder="Floor 2" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>

                <div className="flex items-start gap-3 pt-2">
                  <Checkbox id="bookable" className="mt-0.5 size-4 rounded border-[#10201E]/20" />
                  <div className="flex flex-col">
                    <Label htmlFor="bookable" className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E] cursor-pointer">Shared / Bookable</Label>
                    <span className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">Allow this asset to be booked by employees.</span>
                  </div>
                </div>

              </div>
            </div>

            <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4 flex flex-row items-center justify-end gap-3 sm:flex-row sm:space-x-0">
              <Button variant="outline" className="h-10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]">
                Cancel
              </Button>
              <Button className="h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">
                Register Asset
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {!isEmployee && (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col justify-center gap-1 rounded-2xl border border-[#10201E]/10 bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
            >
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667572]">
                {stat.label}
              </span>
              <span className="font-[family-name:var(--font-inter)] text-[32px] font-semibold tracking-tight text-[#10201E]">
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
        <div className="relative flex-1 max-w-[400px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input placeholder="Search assets..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
            Category <span className="text-[10px]">▼</span>
          </Button>
          <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
            Status <span className="text-[10px]">▼</span>
          </Button>
          <Button variant="outline" className="h-11 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
            Location <span className="text-[10px]">▼</span>
          </Button>
        </div>
      </div>

      <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
              <TableHead className="w-[30%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Asset</TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Category</TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Location</TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Holder</TableHead>
              <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayedAssets.length > 0 ? (
              displayedAssets.map((a) => (
                <TableRow key={a.id} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                  <TableCell className="font-[family-name:var(--font-inter)]">
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-[#10201E]">{a.name}</span>
                      <span className="mt-0.5 text-[13px] text-[#667572]">{a.tag}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{a.category}</TableCell>
                  <TableCell>
                    <StatusBadge value={a.status} />
                  </TableCell>
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{a.location}</TableCell>
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{a.holder || "—"}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                        <DropdownMenuItem>View Asset</DropdownMenuItem>
                        <DropdownMenuItem>Edit Asset</DropdownMenuItem>
                        <DropdownMenuItem>Allocate Asset</DropdownMenuItem>
                        <DropdownMenuItem>Transfer Asset</DropdownMenuItem>
                        <DropdownMenuItem>Raise Maintenance</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">Retire Asset</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center text-center">
                    <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">No assets registered yet</p>
                    <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">Register your first asset to begin tracking its lifecycle.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
