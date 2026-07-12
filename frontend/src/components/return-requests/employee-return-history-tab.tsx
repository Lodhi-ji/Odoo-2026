"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Search, Clock, History } from "lucide-react";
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
import { EmployeeReturnViewDrawer } from "./employee-return-view-drawer";

// ─── Real status model from backend: PENDING | APPROVED | COMPLETED | REJECTED
// Source: /api/allocations/transfers statuses + return request lifecycle.

type ReturnStatus = "PENDING" | "APPROVED" | "COMPLETED" | "REJECTED";

interface ReturnHistoryItem {
  id: string;
  assetTag: string;
  assetName: string;
  category: string;
  returnRequestedAt: string;    // ISO string
  returnedAt: string | null;    // ISO string or null if not yet physical return
  status: ReturnStatus;
  conditionImageName: string | null;
  holderEmail: string;
}

// ─── Mock return history for demonstration ─────────────────────────────────
// In production: GET /api/return-requests?userId=<me>

const MOCK_HISTORY: ReturnHistoryItem[] = [
  {
    id: "RET-2026-001",
    assetTag: "AF-0010",
    assetName: "iPad Pro 11\"",
    category: "Electronics",
    returnRequestedAt: "2026-06-10T09:30:00.000Z",
    returnedAt: "2026-06-10T14:15:00.000Z",
    status: "COMPLETED",
    conditionImageName: "condition_ipad.jpg",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "RET-2026-002",
    assetTag: "AF-0023",
    assetName: "Wireless Keyboard",
    category: "Electronics",
    returnRequestedAt: "2026-07-01T11:00:00.000Z",
    returnedAt: null,
    status: "PENDING",
    conditionImageName: "keyboard_condition.jpg",
    holderEmail: "priya@assetflow.local",
  },
  {
    id: "RET-2026-003",
    assetTag: "AF-0040",
    assetName: "Ergonomic Chair",
    category: "Furniture",
    returnRequestedAt: "2026-05-20T10:00:00.000Z",
    returnedAt: "2026-05-21T09:30:00.000Z",
    status: "APPROVED",
    conditionImageName: "chair_front.webp",
    holderEmail: "raj@assetflow.local",
  },
  {
    id: "RET-2026-004",
    assetTag: "AF-0066",
    assetName: "Sony WH-1000XM5",
    category: "Electronics",
    returnRequestedAt: "2026-04-15T15:30:00.000Z",
    returnedAt: null,
    status: "REJECTED",
    conditionImageName: null,
    holderEmail: "raj@assetflow.local",
  },
];

function getStatusStyle(status: ReturnStatus): string {
  switch (status) {
    case "PENDING":   return "bg-amber-50 text-amber-700";
    case "APPROVED":  return "bg-blue-50 text-blue-700";
    case "COMPLETED": return "bg-[#0f766e]/10 text-[#0f766e]";
    case "REJECTED":  return "bg-red-50 text-red-700";
    default:          return "bg-[#f4f7f6] text-[#667572]";
  }
}

const DATE_FILTERS = [
  { value: "ALL",   label: "All Dates" },
  { value: "WEEK",  label: "This Week" },
  { value: "MONTH", label: "This Month" },
];

function filterByDate(items: ReturnHistoryItem[], filter: string) {
  if (filter === "ALL") return items;
  const today = new Date();
  return items.filter(item => {
    const d = new Date(item.returnRequestedAt);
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

export function EmployeeReturnHistoryTab() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [selectedReturn, setSelectedReturn] = useState<ReturnHistoryItem | null>(null);

  // Filter to current user's history
  const myHistory = MOCK_HISTORY.filter(
    h => !user || h.holderEmail === user.email
  );

  const categories = ["ALL", ...Array.from(new Set(MOCK_HISTORY.map(h => h.category)))];

  const filtered = useMemo(() => {
    let list = myHistory;
    if (searchQuery) {
      list = list.filter(
        h =>
          h.assetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          h.assetTag.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (categoryFilter !== "ALL") {
      list = list.filter(h => h.category === categoryFilter);
    }
    list = filterByDate(list, dateFilter);
    return list;
  }, [myHistory, searchQuery, categoryFilter, dateFilter]);

  return (
    <div className="flex flex-col gap-6">
      {/* Section heading */}
      <div className="flex flex-col gap-1">
        <h2 className={`text-[17px] font-bold text-[#10201E] ${inter}`}>Return History</h2>
        <p className={`text-[13px] text-[#667572] ${inter}`}>
          View all your previously submitted and completed asset returns.
        </p>
      </div>

      {/* SEARCH & FILTER TOOLBAR */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-sm">
        <div className="relative flex-1 min-w-[320px] lg:min-w-[400px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            id="return-history-search"
            placeholder="Search by asset name or tag..."
            className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px] ${inter}`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={categoryFilter} onValueChange={val => setCategoryFilter(val || "ALL")}>
            <SelectTrigger
              id="return-history-category"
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
              id="return-history-date-filter"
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
            <History className="size-10 text-[#DDE3E1]" strokeWidth={1.5} />
            <div className="flex flex-col items-center gap-1 text-center">
              <p className={`text-[15px] font-bold text-[#10201E] ${inter}`}>
                No Return History
              </p>
              <p className={`text-[13px] text-[#667572] max-w-xs ${inter}`}>
                Your previous asset returns will appear here.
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
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Return Requested</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Returned On</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 ${inter}`}>Status</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 h-11 text-right ${inter}`}>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(item => (
                  <TableRow
                    key={item.id}
                    className="border-b border-[#DDE3E1]/50 hover:bg-[#f4f7f6]/30 transition-colors"
                  >
                    <TableCell className="px-5 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>
                          {item.assetName}
                        </span>
                        <span className="text-[11px] text-[#667572] font-mono">{item.assetTag}</span>
                      </div>
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#667572] ${inter}`}>
                      {item.category}
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] ${inter}`}>
                      <div className="flex items-center gap-1.5">
                        <Clock className="size-3 text-[#667572] shrink-0" />
                        {format(new Date(item.returnRequestedAt), "dd MMM yyyy · hh:mm a")}
                      </div>
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] ${inter}`}>
                      {item.returnedAt ? (
                        <span className="text-[#10201E]">
                          {format(new Date(item.returnedAt), "dd MMM yyyy · hh:mm a")}
                        </span>
                      ) : (
                        <span className="text-[#667572]/60">—</span>
                      )}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} ${getStatusStyle(item.status)}`}>
                        {item.status}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4 text-right">
                      <Button
                        id={`view-return-${item.id}`}
                        variant="ghost"
                        className={`h-8 px-3 text-[12px] text-[#667572] hover:text-[#10201E] hover:bg-[#f4f7f6] rounded-lg ${inter}`}
                        onClick={() => setSelectedReturn(item)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* VIEW DETAILS DRAWER */}
      {selectedReturn && (
        <EmployeeReturnViewDrawer
          returnItem={selectedReturn}
          onClose={() => setSelectedReturn(null)}
        />
      )}
    </div>
  );
}
