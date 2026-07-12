"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Search, Calendar as CalendarIcon, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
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
import { mockAssets } from "@/lib/mock-data";

// ─── Mock booking records ────────────────────────────────────────────────────
// In production these would come from the booking service / API.
// We seed realistic records here tied to existing bookable assets.

const MOCK_MY_BOOKINGS = [
  {
    id: "B-1001",
    resourceId: "AF-0114",
    resourceName: "MacBook Pro 14\"",
    category: "Electronics",
    location: "Floor 2",
    startAt: "2026-03-23T10:00:00.000Z",
    endAt: "2026-03-23T12:00:00.000Z",
    status: "COMPLETED",
  },
  {
    id: "B-1002",
    resourceId: "AF-0114",
    resourceName: "MacBook Pro 14\"",
    category: "Electronics",
    location: "Floor 2",
    startAt: "2026-03-24T14:00:00.000Z",
    endAt: "2026-03-24T16:00:00.000Z",
    status: "COMPLETED",
  },
  {
    id: "B-1003",
    resourceId: "AF-0114",
    resourceName: "MacBook Pro 14\"",
    category: "Electronics",
    location: "Floor 2",
    startAt: "2026-03-27T09:00:00.000Z",
    endAt: "2026-03-27T13:00:00.000Z",
    status: "COMPLETED",
  },
  {
    id: "B-2001",
    resourceId: "RES-B2",
    resourceName: "Conference Room B2",
    category: "Rooms",
    location: "Building B",
    startAt: "2026-07-14T10:00:00.000Z",
    endAt: "2026-07-14T12:00:00.000Z",
    status: "UPCOMING",
  },
  {
    id: "B-2002",
    resourceId: "RES-B2",
    resourceName: "Conference Room B2",
    category: "Rooms",
    location: "Building B",
    startAt: "2026-07-15T14:00:00.000Z",
    endAt: "2026-07-15T15:30:00.000Z",
    status: "UPCOMING",
  },
];

type Booking = typeof MOCK_MY_BOOKINGS[0];

// Derive active vs previous based on current datetime
const now = new Date();

function isActive(b: Booking) {
  return new Date(b.endAt) >= now && b.status !== "CANCELLED";
}

function isPrevious(b: Booking) {
  return new Date(b.endAt) < now || b.status === "COMPLETED" || b.status === "CANCELLED";
}

function getDuration(startAt: string, endAt: string): string {
  const diffMs = new Date(endAt).getTime() - new Date(startAt).getTime();
  const diffMins = Math.round(diffMs / 60000);
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "ACTIVE":
      return "bg-[#0f766e]/10 text-[#0f766e]";
    case "UPCOMING":
      return "bg-blue-50 text-blue-700";
    case "COMPLETED":
      return "bg-[#f4f7f6] text-[#667572]";
    case "CANCELLED":
      return "bg-red-50 text-red-700";
    default:
      return "bg-[#f4f7f6] text-[#667572]";
  }
}

const DATE_FILTERS = [
  { value: "ALL", label: "All Time" },
  { value: "TODAY", label: "Today" },
  { value: "WEEK", label: "This Week" },
  { value: "MONTH", label: "This Month" },
];

function filterByDate(bookings: Booking[], filter: string) {
  if (filter === "ALL") return bookings;
  const today = new Date();
  return bookings.filter(b => {
    const start = new Date(b.startAt);
    if (filter === "TODAY") {
      return start.getFullYear() === today.getFullYear() &&
             start.getMonth() === today.getMonth() &&
             start.getDate() === today.getDate();
    }
    if (filter === "WEEK") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
      return start >= weekStart && start < weekEnd;
    }
    if (filter === "MONTH") {
      return start.getFullYear() === today.getFullYear() &&
             start.getMonth() === today.getMonth();
    }
    return true;
  });
}

const inter = "font-[family-name:var(--font-inter)]";

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "PREVIOUS">("ACTIVE");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");

  const allActive = MOCK_MY_BOOKINGS.filter(isActive);
  const allPrevious = MOCK_MY_BOOKINGS.filter(isPrevious);

  const bookings = activeTab === "ACTIVE" ? allActive : allPrevious;

  const categories = ["ALL", ...Array.from(new Set(MOCK_MY_BOOKINGS.map(b => b.category)))];

  const filtered = useMemo(() => {
    let list = bookings;
    if (searchQuery) {
      list = list.filter(b =>
        b.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.resourceId.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (categoryFilter !== "ALL") {
      list = list.filter(b => b.category === categoryFilter);
    }
    list = filterByDate(list, dateFilter);
    return list;
  }, [bookings, searchQuery, categoryFilter, dateFilter]);

  const tabClass = (tab: "ACTIVE" | "PREVIOUS") =>
    `pb-3 px-1 text-[13px] font-bold border-b-2 transition-colors ${inter} ${
      activeTab === tab
        ? "border-[#10201E] text-[#10201E]"
        : "border-transparent text-[#667572] hover:text-[#10201E]"
    }`;

  return (
    <div className={`flex flex-col gap-6 pb-10 ${inter} text-[#10201E]`}>
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="My Bookings"
          description="View and manage your current and previous resource reservations."
        />
        <div className="shrink-0 mt-1">
          <Link href="/bookings">
            <Button variant="outline" className={`flex h-10 items-center gap-2 border-[#DDE3E1] text-[#10201E] px-4 ${inter} text-[13px] font-semibold`}>
              <ArrowLeft className="size-4" />
              Book a Resource
            </Button>
          </Link>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-6 border-b border-[#DDE3E1]">
        <button className={tabClass("ACTIVE")} onClick={() => setActiveTab("ACTIVE")}>
          Active Bookings
          {allActive.length > 0 && (
            <span className="ml-2 rounded-full bg-[#0f766e]/10 px-2 py-0.5 text-[10px] font-bold text-[#0f766e]">
              {allActive.length}
            </span>
          )}
        </button>
        <button className={tabClass("PREVIOUS")} onClick={() => setActiveTab("PREVIOUS")}>
          Previous Bookings
          {allPrevious.length > 0 && (
            <span className="ml-2 rounded-full bg-[#f4f7f6] px-2 py-0.5 text-[10px] font-bold text-[#667572]">
              {allPrevious.length}
            </span>
          )}
        </button>
      </div>

      {/* SECTION SUBTITLE */}
      <div className="flex flex-col gap-1 -mt-2">
        <p className={`text-[13px] text-[#667572] ${inter}`}>
          {activeTab === "ACTIVE"
            ? "View your current and upcoming resource reservations."
            : "View your completed and past resource reservations."}
        </p>
      </div>

      {/* SEARCH & FILTER TOOLBAR */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-sm">
        <div className="relative flex-1 min-w-[320px] lg:min-w-[400px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            placeholder="Search by resource name..."
            className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px] ${inter}`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full lg:w-[210px]">
          <Select value={categoryFilter} onValueChange={val => setCategoryFilter(val || "ALL")}>
            <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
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
            <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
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
            <CalendarIcon className="size-10 text-[#DDE3E1]" />
            <div className="flex flex-col items-center gap-1">
              <p className={`text-[15px] font-bold text-[#10201E] ${inter}`}>
                {activeTab === "ACTIVE" ? "No active bookings" : "No previous bookings"}
              </p>
              <p className={`text-[13px] text-[#667572] ${inter}`}>
                {activeTab === "ACTIVE"
                  ? "You don't have any current or upcoming resource reservations."
                  : "Your completed resource reservations will appear here."}
              </p>
            </div>
            {activeTab === "ACTIVE" && (
              <Link href="/bookings">
                <Button className={`mt-2 h-9 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white rounded-lg text-[13px] font-bold ${inter}`}>
                  Find a Resource
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#f4f7f6]/50 border-b border-[#DDE3E1]">
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 ${inter}`}>Resource</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 ${inter}`}>Category</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 ${inter}`}>Booking Date</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 ${inter}`}>Time</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 ${inter}`}>Duration</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 ${inter}`}>Status</TableHead>
                  <TableHead className={`text-[11px] font-bold text-[#667572] tracking-wider uppercase px-5 py-3 text-right ${inter}`}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(b => (
                  <TableRow key={b.id} className="border-b border-[#DDE3E1]/50 hover:bg-[#f4f7f6]/30 transition-colors">
                    <TableCell className="px-5 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-[13px] font-semibold text-[#10201E] ${inter}`}>{b.resourceName}</span>
                        <span className="text-[11px] text-[#667572] font-mono">{b.resourceId}</span>
                      </div>
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#667572] ${inter}`}>{b.category}</TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] ${inter}`}>
                      {format(new Date(b.startAt), 'dd MMM yyyy')}
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#10201E] ${inter}`}>
                      {format(new Date(b.startAt), 'HH:mm')} – {format(new Date(b.endAt), 'HH:mm')}
                    </TableCell>
                    <TableCell className={`px-5 py-4 text-[13px] text-[#667572] ${inter}`}>
                      {getDuration(b.startAt, b.endAt)}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${inter} ${getStatusStyle(b.status)}`}>
                        {b.status}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          className={`h-8 px-3 text-[12px] text-[#667572] hover:text-[#10201E] hover:bg-[#f4f7f6] rounded-lg ${inter}`}
                        >
                          View Details
                        </Button>
                        {activeTab === "ACTIVE" && b.status === "UPCOMING" && (
                          <Button
                            variant="ghost"
                            className={`h-8 px-3 text-[12px] text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg ${inter}`}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
