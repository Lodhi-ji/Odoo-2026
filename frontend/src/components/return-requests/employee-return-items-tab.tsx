"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Search, PackageOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth";
import { EmployeeReturnModal } from "./employee-return-modal";

// ─── Mock: allocated assets for current EMPLOYEE ─────────────────────────────
// In production this comes from GET /api/allocations?userId=<me>&active=true
// Filtered by the authenticated user's name.

const ALL_ALLOCATIONS = [
  {
    id: "alloc-001",
    tag: "AF-0114",
    name: "MacBook Pro 14\"",
    category: "Electronics",
    allocatedOn: "2026-06-12",
    expectedReturn: "2026-07-24",
    status: "ALLOCATED",
    holderName: "Priya Shah",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "alloc-002",
    tag: "AF-0031",
    name: "Dell Monitor 27\"",
    category: "Electronics",
    allocatedOn: "2026-07-03",
    expectedReturn: "2026-07-30",
    status: "ALLOCATED",
    holderName: "Priya Shah",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "alloc-003",
    tag: "AF-0055",
    name: "Standing Desk",
    category: "Furniture",
    allocatedOn: "2026-05-15",
    expectedReturn: "2026-09-15",
    status: "ALLOCATED",
    holderName: "Raj Patel",
    holderEmail: "raj@assetflow.local",
  },
  {
    id: "alloc-004",
    tag: "AF-0076",
    name: "iPad Pro 12.9\"",
    category: "Electronics",
    allocatedOn: "2026-07-01",
    expectedReturn: "2026-08-01",
    status: "ALLOCATED",
    holderName: "Raj Patel",
    holderEmail: "raj@assetflow.local",
  },
];

type Allocation = typeof ALL_ALLOCATIONS[0];

const DATE_FILTERS = [
  { value: "ALL", label: "All Dates" },
  { value: "WEEK", label: "Allocated This Week" },
  { value: "MONTH", label: "Allocated This Month" },
];

function filterByDate(items: Allocation[], filter: string) {
  if (filter === "ALL") return items;
  const today = new Date();
  return items.filter(item => {
    const d = new Date(item.allocatedOn);
    if (filter === "WEEK") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
      return d >= weekStart && d < weekEnd;
    }
    if (filter === "MONTH") {
      return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
    }
    return true;
  });
}

const inter = "font-[family-name:var(--font-inter)]";

export function EmployeeReturnItemsTab() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [selectedAllocation, setSelectedAllocation] = useState<Allocation | null>(null);
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(new Set());

  // Filter to current user's allocations
  const myAllocations = ALL_ALLOCATIONS.filter(
    a => !user || a.holderEmail === user.email
  );

  const categories = ["ALL", ...Array.from(new Set(myAllocations.map(a => a.category)))];

  const filtered = useMemo(() => {
    let list = myAllocations.filter(a => !submittedIds.has(a.id));
    if (searchQuery) {
      list = list.filter(
        a =>
          a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.tag.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (categoryFilter !== "ALL") {
      list = list.filter(a => a.category === categoryFilter);
    }
    list = filterByDate(list, dateFilter);
    return list;
  }, [myAllocations, searchQuery, categoryFilter, dateFilter, submittedIds]);

  const handleReturnSubmitted = (allocationId: string) => {
    setSubmittedIds(prev => new Set([...prev, allocationId]));
    setSelectedAllocation(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Section heading */}
      <div className="flex flex-col gap-1">
        <h2 className={`text-[17px] font-bold text-[#10201E] ${inter}`}>Your Allocated Items</h2>
        <p className={`text-[13px] text-[#667572] ${inter}`}>
          View your currently allocated assets and submit a return request.
        </p>
      </div>

      {/* SEARCH & FILTER TOOLBAR */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-sm">
        <div className="relative flex-1 min-w-[320px] lg:min-w-[400px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            id="return-items-search"
            placeholder="Search by asset name or tag..."
            className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px] ${inter}`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={categoryFilter} onValueChange={val => setCategoryFilter(val || "ALL")}>
            <SelectTrigger
              id="return-items-category"
              className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}
            >
              <span className={`text-[#667572] shrink-0 text-[13px] ${inter}`}>Category:&nbsp;</span>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className={`${inter} text-[13px]`}>
              {categories.map(c => (
                <SelectItem key={c} value={c}>
                  {c === "ALL" ? "All Categories" : c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={dateFilter} onValueChange={val => setDateFilter(val || "ALL")}>
            <SelectTrigger
              id="return-items-date-filter"
              className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}
            >
              <span className={`text-[#667572] shrink-0 text-[13px] ${inter}`}>Date:&nbsp;</span>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className={`${inter} text-[13px]`}>
              {DATE_FILTERS.map(f => (
                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-xl border border-[#DDE3E1] bg-white shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <PackageOpen className="size-10 text-[#DDE3E1]" strokeWidth={1.5} />
            <div className="flex flex-col items-center gap-1 text-center">
              <p className={`text-[15px] font-bold text-[#10201E] ${inter}`}>
                No Allocated Items
              </p>
              <p className={`text-[13px] text-[#667572] max-w-xs ${inter}`}>
                You currently don&apos;t have any assets available to return.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#f4f7f6]/50 border-b border-[#DDE3E1] hover:bg-[#f4f7f6]/50">
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Asset</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Category</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Allocated On</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Expected Return</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Status</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 text-right ${inter}`}>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(alloc => (
                  <TableRow
                    key={alloc.id}
                    className="border-b border-[#DDE3E1]/50 hover:bg-[#f4f7f6]/30 transition-colors"
                  >
                    <TableCell className="px-5 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>
                          {alloc.name}
                        </span>
                        <span className="text-[11px] text-[#667572] font-mono">{alloc.tag}</span>
                      </div>
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#667572] ${inter}`}>
                      {alloc.category}
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] ${inter}`}>
                      {format(new Date(alloc.allocatedOn), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] ${inter} ${
                      new Date(alloc.expectedReturn) < new Date()
                        ? "text-red-600 font-semibold"
                        : "text-[#10201E]"
                    }`}>
                      {format(new Date(alloc.expectedReturn), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} bg-[#0f766e]/10 text-[#0f766e]`}>
                        ALLOCATED
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4 text-right">
                      <Button
                        id={`return-btn-${alloc.id}`}
                        variant="outline"
                        className={`h-8 px-4 border-[#DDE3E1] text-[#10201E] text-[12px] font-semibold rounded-lg hover:border-[#0f766e]/40 hover:text-[#0f766e] hover:bg-[#0f766e]/5 transition-colors ${inter}`}
                        onClick={() => setSelectedAllocation(alloc)}
                      >
                        Return
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* RETURN MODAL */}
      {selectedAllocation && (
        <EmployeeReturnModal
          allocation={selectedAllocation}
          onClose={() => setSelectedAllocation(null)}
          onSubmitted={() => handleReturnSubmitted(selectedAllocation.id)}
        />
      )}
    </div>
  );
}
