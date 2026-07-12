/* eslint-disable react/no-unescaped-entities */

"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, MoreHorizontal, ChevronLeft, ChevronRight, Calendar, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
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
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

type Booking = {
  id: string;
  startAt: string;
  endAt: string;
  purpose: string | null;
  status: string;
  asset: { id: string; assetTag: string; name: string; location: string | null };
  user: { id: string; name: string; email: string };
};

type Resource = {
  id: string;
  name: string;
  assetTag: string;
  location: string | null;
};

function hoursBetween(start: Date, end: Date) {
  const ms = end.getTime() - start.getTime();
  if (ms <= 0) return "0m";
  const totalMins = Math.round(ms / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours > 0 ? hours + "h " : ""}${mins > 0 ? mins + "m" : ""}`.trim();
}

function formatTime(value: string) {
  const d = new Date(value);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function BookingsPage() {
  const { user } = useAuth();
  const isDeptHead = user?.role === "DEPARTMENT_HEAD";
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResourceId, setSelectedResourceId] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [b, r] = await Promise.all([
          api<Booking[]>("/bookings"),
          api<Resource[]>("/bookings/resources"),
        ]);
        if (!cancelled) {
          setBookings(b);
          setResources(r);
          if (r.length > 0) setSelectedResourceId(r[0]!.id);
        }
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load bookings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const now = new Date();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const activeCount = bookings.filter((b) =>
    ["UPCOMING", "ONGOING"].includes(b.status),
  ).length;
  const todayCount = bookings.filter((b) => {
    const s = new Date(b.startAt);
    return s >= todayStart && s <= todayEnd;
  }).length;
  const upcomingCount = bookings.filter(
    (b) => b.status === "UPCOMING" || new Date(b.startAt) > now,
  ).length;

  const stats = [
    { label: "Available Resources", value: resources.length },
    { label: "Active Bookings", value: activeCount },
    { label: "Bookings Today", value: todayCount },
    { label: "Upcoming Bookings", value: upcomingCount },
  ];

  const timelineStartHour = 8;
  const timelineEndHour = 17;
  const timelineDuration = timelineEndHour - timelineStartHour;
  const hoursGrid = Array.from({ length: timelineDuration + 1 }, (_, i) => timelineStartHour + i);

  const nowTime = now.getHours() + now.getMinutes() / 60;
  const currentPos = ((nowTime - timelineStartHour) / timelineDuration) * 100;

  const selectedResource = resources.find((r) => r.id === selectedResourceId);
  const todayBookingsForResource = useMemo(() => {
    return bookings.filter((b) => {
      if (selectedResourceId && b.asset.id !== selectedResourceId) return false;
      const s = new Date(b.startAt);
      const e = new Date(b.endAt);
      return s <= todayEnd && e >= todayStart && b.status !== "CANCELLED";
    });
  }, [bookings, selectedResourceId, todayStart, todayEnd]);

  const utilizationPct = useMemo(() => {
    const windowMins = timelineDuration * 60;
    let booked = 0;
    for (const b of todayBookingsForResource) {
      const s = Math.max(new Date(b.startAt).getTime(), todayStart.getTime() + timelineStartHour * 3600000);
      const e = Math.min(new Date(b.endAt).getTime(), todayStart.getTime() + timelineEndHour * 3600000);
      if (e > s) booked += (e - s) / 60000;
    }
    return Math.min(100, Math.round((booked / windowMins) * 100));
  }, [todayBookingsForResource, todayStart, timelineDuration, timelineStartHour, timelineEndHour]);

  const upcomingBookings = bookings
    .filter((b) => b.status !== "CANCELLED" && b.status !== "COMPLETED")
    .slice()
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Bookings"
          description={
            isDeptHead
              ? "View and manage bookings for you and your department only."
              : "Reserve shared resources, visualize availability, and prevent scheduling conflicts."
          }
        />

        <Sheet>
          <SheetTrigger render={<Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />}>
            <Plus className="size-4" /> Book Resource
          </SheetTrigger>
          <SheetContent className="flex flex-col sm:max-w-md w-full gap-0 p-0 border-l border-[#10201E]/10" side="right">
            <SheetHeader className="px-6 py-5 border-b border-[#10201E]/10 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">Book Resource</SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                Schedule a reservation for a room, vehicle, or equipment.
              </SheetDescription>
            </SheetHeader>
            
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="resource" className="font-[family-name:var(--font-inter)] text-[13px]">Resource *</Label>
                  <select
                    id="resource"
                    className="font-[family-name:var(--font-inter)] h-10 rounded-md border border-[#10201E]/10 bg-white px-3 text-[13px]"
                    defaultValue=""
                  >
                    <option value="" disabled>Select resource</option>
                    {resources.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="book_date" className="font-[family-name:var(--font-inter)] text-[13px]">Date *</Label>
                  <Input id="book_date" type="date" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="start_time" className="font-[family-name:var(--font-inter)] text-[13px]">Start Time *</Label>
                    <Input id="start_time" type="time" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="end_time" className="font-[family-name:var(--font-inter)] text-[13px]">End Time *</Label>
                    <Input id="end_time" type="time" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="purpose" className="font-[family-name:var(--font-inter)] text-[13px]">Purpose</Label>
                  <Input id="purpose" placeholder="Team planning meeting" className="font-[family-name:var(--font-inter)] h-10 bg-white" />
                </div>
              </div>
            </div>

            <SheetFooter className="border-t border-[#10201E]/10 px-6 py-4 flex flex-row items-center justify-end gap-3 sm:flex-row sm:space-x-0">
              <Button variant="outline" className="h-10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold border-[#10201E]/10 text-[#10201E]">
                Cancel
              </Button>
              <Button className="h-10 px-5 bg-[#061614] hover:bg-[#061614]/90 text-white font-[family-name:var(--font-inter)] text-[13px] font-semibold">
                Confirm Booking
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div key={i} className="flex flex-col justify-center rounded-[14px] border border-[#10201E]/10 bg-white p-4 shadow-none">
            <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667572]">
              {stat.label}
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-inter)] text-[28px] font-semibold tracking-tight text-[#10201E] leading-none">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Resource Schedule</h2>
            <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Explore availability and book shared resources without overlapping reservations.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <select
              value={selectedResourceId}
              onChange={(e) => setSelectedResourceId(e.target.value)}
              className="h-10 shrink-0 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[#10201E] text-[13px]"
            >
              {resources.length === 0 ? (
                <option value="">No resources</option>
              ) : (
                resources.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))
              )}
            </select>
            <div className="flex items-center gap-1 rounded-md border border-[#10201E]/10 bg-white p-1">
              <Button variant="ghost" size="icon" className="size-7 rounded-sm text-[#667572] hover:text-[#10201E]">
                <ChevronLeft className="size-4" />
              </Button>
              <span className="px-2 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#10201E]">Today</span>
              <Button variant="ghost" size="icon" className="size-7 rounded-sm text-[#667572] hover:text-[#10201E]">
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <Button variant="outline" className="h-10 shrink-0 gap-2 border-[#10201E]/10 bg-white font-[family-name:var(--font-inter)] text-[#10201E]">
              {formatDate(now)} <Calendar className="size-4 opacity-50" />
            </Button>
          </div>
        </div>

        <div className="w-full overflow-x-auto pb-6">
          <div className="min-w-[800px] w-full pt-4">
            <div className="relative h-6 w-full mb-2">
              {hoursGrid.map((h, i) => {
                const pos = (i / timelineDuration) * 100;
                return (
                  <div key={h} className="absolute -translate-x-1/2 font-[family-name:var(--font-jakarta)] text-[11px] font-medium text-[#667572]" style={{ left: `${pos}%` }}>
                    {h.toString().padStart(2, '0')}:00
                  </div>
                );
              })}
            </div>

            <div className="relative h-28 w-full border-y border-[#10201E]/10 bg-[#f4f7f6]/30 cursor-pointer hover:bg-[#f4f7f6]/60 transition-colors">
              {hoursGrid.map((h, i) => {
                const pos = (i / timelineDuration) * 100;
                return (
                  <div key={`line-${h}`} className="absolute top-0 bottom-0 border-l border-[#10201E]/5" style={{ left: `${pos}%` }} />
                );
              })}

              {currentPos >= 0 && currentPos <= 100 ? (
                <div 
                  className="absolute top-[-10px] bottom-0 z-10 w-px bg-[#0B302A]"
                  style={{ left: `${currentPos}%` }}
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 size-2 rounded-full bg-[#0B302A] ring-2 ring-white" />
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 font-[family-name:var(--font-jakarta)] text-[10px] font-bold text-[#0B302A]">NOW</div>
                </div>
              ) : null}

              <div className="absolute inset-0 pt-4 pb-4">
                {todayBookingsForResource.map((b) => {
                  const sDate = new Date(b.startAt);
                  const eDate = new Date(b.endAt);
                  const s = sDate.getHours() + sDate.getMinutes() / 60;
                  const e = eDate.getHours() + eDate.getMinutes() / 60;
                  const sClamp = Math.max(timelineStartHour, Math.min(s, timelineEndHour));
                  const eClamp = Math.max(timelineStartHour, Math.min(e, timelineEndHour));
                  
                  if (eClamp <= timelineStartHour || sClamp >= timelineEndHour) return null;

                  const left = ((sClamp - timelineStartHour) / timelineDuration) * 100;
                  const width = ((eClamp - sClamp) / timelineDuration) * 100;

                  return (
                    <div 
                      key={b.id}
                      className="absolute top-3 h-[72px] rounded-xl border border-[#0B302A]/20 bg-[#eef3f1] p-2.5 shadow-sm hover:border-[#0B302A]/40 hover:shadow-md transition-all cursor-pointer z-20"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    >
                      <div className="flex h-full flex-col overflow-hidden whitespace-nowrap">
                        <span className="font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] truncate">
                          {b.user.name}
                        </span>
                        <span className="mt-0.5 font-[family-name:var(--font-inter)] text-[11px] text-[#667572] truncate">
                          {formatTime(b.startAt)} – {formatTime(b.endAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="size-2.5 rounded-full bg-[#10201E]/10" />
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572]">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="size-2.5 rounded-sm bg-[#0B302A]/20" />
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572]">Booked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-px h-3 bg-[#0B302A]" />
              <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#0B302A] font-semibold">Current Time</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-[family-name:var(--font-jakarta)] text-[11px] uppercase tracking-wide text-[#667572]">
              Today&apos;s Utilization{selectedResource ? ` · ${selectedResource.name}` : ""}
            </span>
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[#10201E]/10">
              <div className="h-full bg-[#0B302A]" style={{ width: `${utilizationPct}%` }} />
            </div>
            <span className="font-[family-name:var(--font-inter)] text-[12px] font-medium text-[#10201E]">{utilizationPct}%</span>
          </div>
        </div>
      </div>

      <div className="mt-16 flex flex-col">
        <div className="mb-6 flex flex-col gap-1">
          <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">Upcoming Bookings</h2>
          <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">View and manage scheduled resource reservations.</p>
        </div>

        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
          <div className="relative flex-1 max-w-[400px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input placeholder="Search bookings..." className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]" />
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
          <Table className="w-full">
            <TableHeader>
              <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Resource</TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Booked By</TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Date</TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Time</TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Duration</TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Status</TableHead>
                <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667572]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcomingBookings.length > 0 ? (
                upcomingBookings.map((b) => (
                  <TableRow key={b.id} className="h-16 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30 transition-colors">
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">{b.asset.name}</TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#10201E]">{b.user.name}</TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{formatDate(b.startAt)}</TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {formatTime(b.startAt)}–{formatTime(b.endAt)}
                    </TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {hoursBetween(new Date(b.startAt), new Date(b.endAt))}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={b.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-[#667572]" />}>
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="font-[family-name:var(--font-inter)]">
                          <DropdownMenuItem>View Booking</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">Cancel Booking</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-sm text-[#667572]">
                    {loading ? "Loading…" : "No upcoming bookings"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
