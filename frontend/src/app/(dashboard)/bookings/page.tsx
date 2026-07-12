"use client";

import { useState, useEffect } from "react";
import { format, addDays, startOfDay, subDays, setHours, setMinutes } from "date-fns";
import { Search, ChevronLeft, ChevronRight, Calendar as CalendarIcon, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { mockAssets } from "@/lib/mock-data";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

type Resource = typeof mockAssets[0];

export default function BookingsPage() {
  const { user } = useAuth();
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 2, 23)); // 23 Mar 2026
  
  // Selected Resource
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  
  // Timeline start date (scroll window)
  const [timelineStart, setTimelineStart] = useState<Date>(startOfDay(new Date(2026, 2, 23)));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [bookings, setBookings] = useState<any[]>([]);
  
  // Booking Selection state (From & To)
  const [fromDate, setFromDate] = useState<Date>(new Date(2026, 2, 23));
  const [fromTime, setFromTime] = useState("10:00");
  const [toDate, setToDate] = useState<Date>(new Date(2026, 2, 23));
  const [toTime, setToTime] = useState("12:00");
  
  // Status check states
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [conflict, setConflict] = useState<any>(null);
  const [verifiedRange, setVerifiedRange] = useState<{ startAt: Date; endAt: Date } | null>(null);
  const [success, setSuccess] = useState(false);

  // Filter Bookable Resources
  const availableResources = mockAssets.filter(a => a.bookable && a.status === "AVAILABLE");
  
  const filteredResources = availableResources.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = category === "ALL" || r.category === category;
    return matchesSearch && matchesCategory;
  });

  const categories = ["ALL", ...Array.from(new Set(availableResources.map(r => r.category)))];

  const fetchAvailability = async (resource: Resource, start: Date) => {
    try {
      const fromStr = start.toISOString();
      const toStr = addDays(start, 7).toISOString();
      const res = await fetch(`http://localhost:5001/api/bookings/availability?resourceId=${resource.tag}&from=${fromStr}&to=${toStr}`);
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch availability");
    }
  };

  const handleSelectResource = (resource: Resource) => {
    setSelectedResource(resource);
    setTimelineStart(startOfDay(selectedDate));
    fetchAvailability(resource, startOfDay(selectedDate));
    setConflict(null);
    setSuccess(false);
    setVerifiedRange(null);
    
    // Set default selection matching the search date
    setFromDate(selectedDate);
    setToDate(selectedDate);
  };

  const handleNextWeek = () => {
    const next = addDays(timelineStart, 7);
    setTimelineStart(next);
    if (selectedResource) fetchAvailability(selectedResource, next);
  };

  const handlePrevWeek = () => {
    const prev = subDays(timelineStart, 7);
    setTimelineStart(prev);
    if (selectedResource) fetchAvailability(selectedResource, prev);
  };

  const parseTime = (date: Date, timeStr: string) => {
    const [hours, mins] = timeStr.split(":").map(Number);
    return setMinutes(setHours(date, hours), mins);
  };

  // Perform pre-check validation on backend
  const handleCheckRange = async () => {
    if (!selectedResource) return;
    setConflict(null);
    setSuccess(false);
    setVerifiedRange(null);
    
    const startAt = parseTime(fromDate, fromTime);
    const endAt = parseTime(toDate, toTime);

    if (startAt >= endAt) {
      toast.error("End time must be after start time");
      return;
    }

    try {
      const fromStr = startAt.toISOString();
      const toStr = endAt.toISOString();
      const res = await fetch(`http://localhost:5001/api/bookings/availability?resourceId=${selectedResource.tag}&from=${fromStr}&to=${toStr}`);
      if (res.ok) {
        const overlapping: any[] = await res.json();
        if (overlapping.length > 0) {
          setConflict(overlapping[0]);
        } else {
          setVerifiedRange({ startAt, endAt });
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to check availability");
    }
  };

  // Commit booking creation
  const handleConfirmBooking = async () => {
    if (!selectedResource || !verifiedRange) return;
    
    try {
      const res = await fetch("http://localhost:5001/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: selectedResource.tag,
          startAt: verifiedRange.startAt.toISOString(),
          endAt: verifiedRange.endAt.toISOString()
        })
      });

      if (res.status === 409) {
        const data = await res.json();
        setConflict(data.conflict);
        setVerifiedRange(null);
        toast.error("Conflict detected. The slot was booked in the meantime.");
      } else if (res.ok) {
        setSuccess(true);
        setVerifiedRange(null);
        fetchAvailability(selectedResource, timelineStart);
      } else {
        toast.error("An error occurred while booking");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to connect to server");
    }
  };

  // Timeline computation helpers
  const days = Array.from({ length: 7 }).map((_, i) => addDays(timelineStart, i));
  const timelineEnd = addDays(timelineStart, 7);

  // Now indicator
  const now = new Date();
  const showNow = now >= timelineStart && now < timelineEnd;
  const nowPct = showNow ? ((now.getTime() - timelineStart.getTime()) / (7 * 24 * 3600 * 1000) * 100) : 0;

  // Selected range positioning for timeline preview
  const sAt = parseTime(fromDate, fromTime);
  const eAt = parseTime(toDate, toTime);
  const showSelectionOnTimeline = sAt < timelineEnd && eAt > timelineStart;
  const selLeft = showSelectionOnTimeline ? Math.max(0, (sAt.getTime() - timelineStart.getTime()) / (7 * 24 * 3600 * 1000) * 100) : 0;
  const selRight = showSelectionOnTimeline ? Math.min(100, (eAt.getTime() - timelineStart.getTime()) / (7 * 24 * 3600 * 1000) * 100) : 0;
  const selWidth = selRight - selLeft;

  return (
    <div className="flex flex-col gap-6 pb-10 font-sans text-[#10201E]">
      <PageHeader
        title="Bookings"
        description="Find available resources, explore their schedules, and reserve the time you need."
      />

      {/* FIND A RESOURCE */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] font-bold text-[#10201E]">Find a Resource</h2>
          <p className="text-[13px] text-[#667572]">Search available resources and check their schedule before booking.</p>
        </div>

        {/* SEARCH & FILTERS TOOLBAR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input 
              placeholder="Search by resource name, asset tag..." 
              className="pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px]"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div>
            <Select value={category} onValueChange={(val) => setCategory(val || "ALL")}>
              <SelectTrigger className="h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input 
              type="date" 
              value={format(selectedDate, 'yyyy-MM-dd')} 
              onChange={e => setSelectedDate(new Date(e.target.value))} 
              className="pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px]" 
            />
          </div>
          <Button className="h-11 bg-[#061614] hover:bg-[#061614]/90 text-white rounded-lg text-[13px] font-bold">
            Search Resources
          </Button>
        </div>
      </div>

      {/* RESOURCE GRID */}
      {!selectedResource && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map(r => (
            <div 
              key={r.id} 
              className="flex flex-col rounded-xl border border-[#DDE3E1] bg-white p-4 shadow-sm transition-all hover:border-[#0f766e]/30 cursor-pointer"
              onClick={() => handleSelectResource(r)}
            >
              <div className="flex flex-col gap-0.5 mb-2">
                <span className="text-[15px] font-bold text-[#10201E] flex items-center gap-1.5">
                  {r.category === 'Rooms' ? '▣' : '💻'} {r.name}
                </span>
                <span className="text-[12px] text-[#667572] font-mono">{r.tag}</span>
              </div>
              <div className="text-[12px] text-[#667572] mb-4">
                {r.category} &middot; {r.location}
              </div>
              <div className="mt-auto flex items-center justify-between">
                <span className="rounded bg-[#0f766e]/10 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#0f766e] uppercase">
                  AVAILABLE
                </span>
                <span className="text-[#0f766e] text-[12px] font-bold hover:underline">
                  Select &rarr;
                </span>
              </div>
            </div>
          ))}
          {filteredResources.length === 0 && (
            <div className="col-span-full py-12 text-center text-[14px] text-[#667572]">
              No bookable resources matching search filters.
            </div>
          )}
        </div>
      )}

      {/* SELECTED RESOURCE AVAILABILITY & WORKFLOW */}
      {selectedResource && (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2">
          {/* Selected Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-[#0f766e]/5 border border-[#0f766e]/20 p-4 rounded-xl">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-[#0f766e] tracking-wider uppercase">Selected Resource</span>
              <h3 className="text-[18px] font-bold text-[#10201E] flex items-center gap-1.5">
                {selectedResource.category === 'Rooms' ? '▣' : '💻'} {selectedResource.name}
              </h3>
              <span className="text-[12px] text-[#667572]">
                {selectedResource.tag} &middot; {selectedResource.category} &middot; {selectedResource.location}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-4 sm:mt-0">
              <span className="rounded bg-[#0f766e]/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#0f766e] uppercase">
                ● AVAILABLE
              </span>
              <Button variant="outline" className="border-[#DDE3E1] text-[#10201E] h-9 px-4 rounded-lg text-[12px] font-bold" onClick={() => { setSelectedResource(null); setConflict(null); setSuccess(false); setVerifiedRange(null); }}>
                Change Resource
              </Button>
            </div>
          </div>

          {/* TIMELINE SECTION */}
          <div className="flex flex-col bg-white rounded-xl border border-[#DDE3E1] shadow-[0_2px_10px_rgba(0,0,0,0.01)] overflow-hidden">
            {/* Header controls */}
            <div className="flex items-center justify-between p-3 border-b border-[#DDE3E1] bg-[#f4f7f6]/50">
              <Button variant="ghost" size="sm" onClick={handlePrevWeek} className="gap-1.5 text-[#667572] hover:text-[#10201E] text-[12px] font-bold">
                <ChevronLeft className="size-4" /> PREVIOUS 7 DAYS
              </Button>
              <span className="text-[13px] font-bold text-[#10201E]">
                {format(timelineStart, 'dd MMM')} &mdash; {format(addDays(timelineStart, 6), 'dd MMM yyyy')}
              </span>
              <Button variant="ghost" size="sm" onClick={handleNextWeek} className="gap-1.5 text-[#667572] hover:text-[#10201E] text-[12px] font-bold">
                NEXT 7 DAYS <ChevronRight className="size-4" />
              </Button>
            </div>

            {/* Continuous Horizontal Gantt-Style track */}
            <div className="overflow-x-auto">
              <div className="min-w-[1000px] flex flex-col relative py-4">
                
                {/* Date Grid Row Header */}
                <div className="flex border-b border-[#DDE3E1] pb-2">
                  {days.map(day => (
                    <div key={day.toISOString()} className="flex-1 text-center border-r border-[#DDE3E1]/50 last:border-r-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#10201E]">{format(day, 'EEE')}</span>
                      <span className="block text-[12px] text-[#667572] mt-0.5">{format(day, 'dd MMM')}</span>
                    </div>
                  ))}
                </div>

                {/* Hour Scale Ticks */}
                <div className="flex border-b border-[#DDE3E1]/50 bg-[#f4f7f6]/20 text-[9px] font-mono text-[#667572]/70 py-1">
                  {days.map(day => (
                    <div key={day.toISOString()} className="flex-1 flex justify-between px-2 border-r border-[#DDE3E1]/50 last:border-r-0">
                      <span>00</span>
                      <span>06</span>
                      <span>12</span>
                      <span>18</span>
                    </div>
                  ))}
                </div>

                {/* Gantt availability continuous track */}
                <div className="relative h-[90px] bg-[#f4f7f6]/30 border-b border-[#DDE3E1]/20">
                  {/* Vertical Day separating borders */}
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="absolute top-0 bottom-0 border-l border-dashed border-[#DDE3E1]" style={{ left: `${((i + 1) / 7) * 100}%` }} />
                  ))}

                  {/* Render Booked Blocks */}
                  {bookings.map(b => {
                    const bStart = new Date(b.startAt);
                    const bEnd = new Date(b.endAt);
                    const left = Math.max(0, (bStart.getTime() - timelineStart.getTime()) / (7 * 24 * 3600 * 1000) * 100);
                    const right = Math.min(100, (bEnd.getTime() - timelineStart.getTime()) / (7 * 24 * 3600 * 1000) * 100);
                    const width = right - left;
                    if (width <= 0 || left >= 100 || right <= 0) return null;

                    return (
                      <div 
                        key={b.id} 
                        className="absolute h-9 top-2 rounded-lg bg-[#10201E]/5 border border-[#DDE3E1] px-2 flex items-center justify-between text-[#10201E] text-[10px] overflow-hidden"
                        style={{ left: `${left}%`, width: `${width}%` }}
                        title={`Booked: ${format(bStart, 'dd MMM HH:mm')} - ${format(bEnd, 'dd MMM HH:mm')}`}
                      >
                        <span className="font-bold text-[#667572] truncate">BOOKED</span>
                        <span className="font-mono text-[9px] opacity-75 hidden sm:inline">{format(bStart, 'HH:mm')}–{format(bEnd, 'HH:mm')}</span>
                      </div>
                    );
                  })}

                  {/* Render Selected Preview block (teal or red conflict) */}
                  {showSelectionOnTimeline && (
                    <div 
                      className={`absolute h-9 bottom-2 rounded-lg border px-2 flex items-center justify-between text-[10px] z-10 transition-all ${
                        conflict 
                          ? "bg-red-50 border-red-400 text-red-700 animate-pulse" 
                          : "bg-[#0f766e]/10 border-[#0f766e] text-[#0f766e]"
                      }`}
                      style={{ left: `${selLeft}%`, width: `${selWidth}%` }}
                    >
                      <span className="font-bold truncate">{conflict ? "CONFLICT" : "SELECTED RANGE"}</span>
                      <span className="font-mono text-[9px] opacity-90 hidden sm:inline">{format(sAt, 'HH:mm')}–{format(eAt, 'HH:mm')}</span>
                    </div>
                  )}

                  {/* Now Indicator line */}
                  {showNow && (
                    <div className="absolute top-0 bottom-0 border-l-2 border-[#0f766e] z-20 pointer-events-none flex flex-col justify-start items-center" style={{ left: `${nowPct}%` }}>
                      <span className="bg-[#0f766e] text-white text-[8px] px-1 py-0.2 rounded font-bold tracking-wider -mt-3.5 shadow-sm">NOW</span>
                    </div>
                  )}
                </div>

                {/* Sub-Legend */}
                <div className="flex items-center gap-4 px-4 mt-2 text-[10px] font-bold text-[#667572]">
                  <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-[#f4f7f6] border border-[#DDE3E1]"></div> AVAILABLE</div>
                  <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-[#10201E]/5 border border-[#DDE3E1]"></div> BOOKED</div>
                  <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-[#0f766e]"></div> SELECTED</div>
                  {conflict && <div className="flex items-center gap-1.5"><div className="size-2 rounded bg-red-400"></div> CONFLICT</div>}
                </div>

              </div>
            </div>
          </div>

          {/* BOOKING INPUT CONTROLS */}
          <div className="flex flex-col gap-5 bg-white rounded-xl border border-[#DDE3E1] p-5 shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
            <h3 className="text-[15px] font-bold text-[#10201E]">Book This Resource</h3>
            
            <div className="flex flex-col lg:flex-row gap-4 lg:items-end w-full">
              <div className="flex flex-col gap-1 w-full lg:flex-1">
                <span className="text-[10px] font-bold text-[#667572] uppercase tracking-wider">From Date</span>
                <Input 
                  type="date" 
                  value={format(fromDate, 'yyyy-MM-dd')} 
                  onChange={e => {
                    const d = new Date(e.target.value);
                    setFromDate(d);
                    setVerifiedRange(null);
                  }} 
                  className="bg-white border border-[#DDE3E1] h-11 rounded-lg text-[#10201E] text-[13px]" 
                />
              </div>
              <div className="flex flex-col gap-1 w-full lg:w-[120px]">
                <span className="text-[10px] font-bold text-[#667572] uppercase tracking-wider">From Time</span>
                <Input 
                  type="time" 
                  value={fromTime} 
                  onChange={e => {
                    setFromTime(e.target.value);
                    setVerifiedRange(null);
                  }} 
                  className="bg-white border border-[#DDE3E1] h-11 rounded-lg text-[#10201E] text-[13px]" 
                />
              </div>

              <div className="hidden lg:block text-[#667572] pb-3 text-lg">&rarr;</div>

              <div className="flex flex-col gap-1 w-full lg:flex-1">
                <span className="text-[10px] font-bold text-[#667572] uppercase tracking-wider">To Date</span>
                <Input 
                  type="date" 
                  value={format(toDate, 'yyyy-MM-dd')} 
                  onChange={e => {
                    const d = new Date(e.target.value);
                    setToDate(d);
                    setVerifiedRange(null);
                  }} 
                  className="bg-white border border-[#DDE3E1] h-11 rounded-lg text-[#10201E] text-[13px]" 
                />
              </div>
              <div className="flex flex-col gap-1 w-full lg:w-[120px]">
                <span className="text-[10px] font-bold text-[#667572] uppercase tracking-wider">To Time</span>
                <Input 
                  type="time" 
                  value={toTime} 
                  onChange={e => {
                    setToTime(e.target.value);
                    setVerifiedRange(null);
                  }} 
                  className="bg-white border border-[#DDE3E1] h-11 rounded-lg text-[#10201E] text-[13px]" 
                />
              </div>

              <Button 
                onClick={handleCheckRange} 
                className="h-11 w-full lg:w-auto px-6 bg-[#061614] hover:bg-[#061614]/90 text-white rounded-lg text-[13px] font-bold"
              >
                Check Range
              </Button>
            </div>

            {/* RESULTS STATE BANNERS */}
            {conflict && (
              <div className="mt-2 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-[14px]">
                    <span>⚠</span> RESOURCE UNAVAILABLE
                  </div>
                  <p className="text-[13px]">Your selected period overlaps with an existing booking.</p>
                  <p className="text-[12px] font-bold text-red-900 mt-1">
                    Conflict: {format(new Date(conflict.startAt), 'dd MMM, hh:mm a')} &rarr; {format(new Date(conflict.endAt), 'dd MMM, hh:mm a')}
                  </p>
                </div>
                <Button 
                  onClick={() => { setConflict(null); }} 
                  className="h-9 px-4 bg-red-800 hover:bg-red-900 text-white rounded-lg text-[12px] font-bold self-start md:self-center"
                >
                  Change Time
                </Button>
              </div>
            )}

            {verifiedRange && (
              <div className="mt-2 p-4 rounded-lg bg-[#0f766e]/5 border border-[#0f766e]/20 text-[#0f766e] flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-[14px]">
                    <span>✓</span> RESOURCE AVAILABLE
                  </div>
                  <p className="text-[13px] opacity-90">{selectedResource.name} is available for the complete selected period.</p>
                  <p className="text-[12px] font-bold text-[#10201E] mt-1">
                    Requested: {format(verifiedRange.startAt, 'dd MMM, hh:mm a')} &rarr; {format(verifiedRange.endAt, 'dd MMM, hh:mm a')}
                  </p>
                </div>
                <Button 
                  onClick={handleConfirmBooking} 
                  className="h-9 px-5 bg-[#0f766e] hover:bg-[#0f766e]/90 text-white rounded-lg text-[12px] font-bold self-start md:self-center"
                >
                  Confirm Booking
                </Button>
              </div>
            )}

            {success && (
              <div className="mt-2 p-4 rounded-lg bg-[#0f766e]/10 border border-[#0f766e]/20 text-[#0f766e] animate-in fade-in">
                <div className="flex items-center gap-1.5 font-bold text-[14px]">
                  <span>✓</span> BOOKING CONFIRMED
                </div>
                <p className="text-[13px] mt-0.5">The resource has been reserved successfully.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
