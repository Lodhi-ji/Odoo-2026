"use client";

import { useState } from "react";
import { format, startOfDay, addDays } from "date-fns";
import { Search, Calendar as CalendarIcon, CalendarDays } from "lucide-react";
import Link from "next/link";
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
  
  // 24-Hour bookings state for the selected day
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [bookings, setBookings] = useState<any[]>([]);
  
  // Booking Selection state (From & To Time)
  const [fromTime, setFromTime] = useState("10:00");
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

  const fetchAvailability = async (resource: Resource, date: Date) => {
    try {
      const start = startOfDay(date);
      const fromStr = start.toISOString();
      const toStr = addDays(start, 1).toISOString();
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

  const handleSearch = () => {
    setSelectedResource(null);
    setConflict(null);
    setVerifiedRange(null);
    setSuccess(false);
  };

  const handleSelectResource = (resource: Resource) => {
    setSelectedResource(resource);
    fetchAvailability(resource, selectedDate);
    setConflict(null);
    setSuccess(false);
    setVerifiedRange(null);
  };

  const parseTime = (date: Date, timeStr: string) => {
    const [hours, mins] = timeStr.split(":").map(Number);
    const d = new Date(date);
    d.setHours(hours, mins, 0, 0);
    return d;
  };

  // Perform pre-check validation on backend
  const handleCheckRange = async () => {
    if (!selectedResource) return;
    setConflict(null);
    setSuccess(false);
    setVerifiedRange(null);
    
    const startAt = parseTime(selectedDate, fromTime);
    const endAt = parseTime(selectedDate, toTime);

    if (startAt >= endAt) {
      toast.error("To Time must be after From Time");
      return;
    }

    try {
      const fromStr = startAt.toISOString();
      const toStr = endAt.toISOString();
      const res = await fetch(`http://localhost:5001/api/bookings/availability?resourceId=${selectedResource.tag}&from=${fromStr}&to=${toStr}`);
      if (res.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
        fetchAvailability(selectedResource, selectedDate);
      } else {
        toast.error("An error occurred while booking");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to connect to server");
    }
  };

  // Now indicator
  const now = new Date();
  const showNow = now.getFullYear() === selectedDate.getFullYear() &&
                  now.getMonth() === selectedDate.getMonth() &&
                  now.getDate() === selectedDate.getDate();
  const nowPct = showNow ? ((now.getHours() * 60 + now.getMinutes()) / 1440 * 100) : 0;

  // Selected range positioning for timeline preview
  const [sh, sm] = fromTime.split(':').map(Number);
  const [eh, em] = toTime.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const selLeft = (startMin / 1440) * 100;
  const selWidth = ((endMin - startMin) / 1440) * 100;

  const inter = "font-[family-name:var(--font-inter)]";

  return (
    <div className={`flex flex-col gap-6 pb-10 ${inter} text-[#10201E]`}>
      {/* PAGE HEADER with My Bookings action button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Bookings"
          description="Find available resources, explore their schedules, and reserve the time you need."
        />
        <div className="shrink-0 mt-1">
          <Link href="/bookings/my">
            <Button className={`flex h-10 items-center gap-2 bg-[#061614] px-4 ${inter} text-[13px] font-semibold text-white hover:bg-[#061614]/90`}>
              <CalendarDays className="size-4" />
              My Bookings
            </Button>
          </Link>
        </div>
      </div>

      {/* FIND A RESOURCE */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className={`text-[18px] font-bold text-[#10201E] ${inter}`}>Find a Resource</h2>
          <p className={`text-[13px] text-[#667572] ${inter}`}>Search available resources and check their schedule before booking.</p>
        </div>

        {/* SEARCH & FILTERS TOOLBAR */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch bg-white p-4 rounded-xl border border-[#DDE3E1] shadow-sm">
          <div className="relative flex-1 min-w-[320px] lg:min-w-[420px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input 
              placeholder="Search by resource name, asset tag, or location..." 
              className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] placeholder:text-[#667572]/70 text-[13px] ${inter}`}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="w-full lg:w-[220px]">
            <Select value={category} onValueChange={(val) => setCategory(val || "ALL")}>
              <SelectTrigger className={`h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className={`${inter} text-[13px]`}>
                {categories.map(c => <SelectItem key={c} value={c}>{c === "ALL" ? "All Categories" : c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full lg:w-[230px] relative">
            <CalendarIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input 
              type="date" 
              value={format(selectedDate, 'yyyy-MM-dd')} 
              onChange={e => {
                const d = new Date(e.target.value);
                setSelectedDate(d);
                setSelectedResource(null);
                setConflict(null);
                setVerifiedRange(null);
                setSuccess(false);
              }} 
              className={`pl-9 h-11 bg-white border border-[#DDE3E1] rounded-lg text-[#10201E] text-[13px] ${inter}`}
            />
          </div>
          <Button onClick={handleSearch} className={`h-11 w-full lg:w-[220px] bg-[#061614] hover:bg-[#061614]/90 text-white rounded-lg text-[13px] font-bold ${inter}`}>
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
                <span className={`text-[15px] font-bold text-[#10201E] flex items-center gap-1.5 ${inter}`}>
                  {r.category === 'Rooms' ? '▣' : '💻'} {r.name}
                </span>
                <span className="text-[12px] text-[#667572] font-mono">{r.tag}</span>
              </div>
              <div className={`text-[12px] text-[#667572] mb-4 ${inter}`}>
                {r.category} &middot; {r.location}
              </div>
              <div className="mt-auto flex items-center justify-between">
                <span className={`rounded bg-[#0f766e]/10 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#0f766e] uppercase ${inter}`}>
                  AVAILABLE
                </span>
                <span className={`text-[#0f766e] text-[12px] font-bold hover:underline ${inter}`}>
                  Select &rarr;
                </span>
              </div>
            </div>
          ))}
          {filteredResources.length === 0 && (
            <div className={`col-span-full py-12 text-center text-[14px] text-[#667572] ${inter}`}>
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
              <span className={`text-[10px] font-bold text-[#0f766e] tracking-wider uppercase ${inter}`}>Selected Resource</span>
              <h3 className={`text-[18px] font-bold text-[#10201E] flex items-center gap-1.5 ${inter}`}>
                {selectedResource.category === 'Rooms' ? '▣' : '💻'} {selectedResource.name}
              </h3>
              <span className={`text-[12px] text-[#667572] ${inter}`}>
                {selectedResource.tag} &middot; {selectedResource.category} &middot; {selectedResource.location}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-4 sm:mt-0">
              <span className={`rounded bg-[#0f766e]/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#0f766e] uppercase ${inter}`}>
                ● AVAILABLE
              </span>
              <Button variant="outline" className={`border-[#DDE3E1] text-[#10201E] h-9 px-4 rounded-lg text-[12px] font-bold ${inter}`} onClick={() => { setSelectedResource(null); setConflict(null); setSuccess(false); setVerifiedRange(null); }}>
                Change Resource
              </Button>
            </div>
          </div>

          {/* TIMELINE SECTION */}
          <div className="flex flex-col bg-white rounded-xl border border-[#DDE3E1] shadow-[0_2px_10px_rgba(0,0,0,0.01)] p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDE3E1]">
              <span className={`text-[13px] font-bold text-[#10201E] ${inter} uppercase tracking-wider`}>
                AVAILABILITY &middot; {format(selectedDate, 'dd MMM yyyy')}
              </span>
            </div>

            {/* 24-hour horizontal track */}
            <div className="relative w-full h-[110px] bg-[#f4f7f6]/40 border border-[#DDE3E1] rounded-xl overflow-hidden mt-4">
              {/* Grid hour separator lines */}
              {Array.from({ length: 9 }).map((_, i) => {
                const left = (i / 8) * 100;
                return (
                  <div 
                    key={i} 
                    className="absolute top-0 bottom-0 border-l border-[#DDE3E1]"
                    style={{ left: `${left}%` }}
                  />
                );
              })}

              {/* Render Booked Blocks */}
              {bookings.map(b => {
                const bStart = new Date(b.startAt);
                const bEnd = new Date(b.endAt);
                const bStartMin = bStart.getHours() * 60 + bStart.getMinutes();
                const bEndMin = bEnd.getHours() * 60 + bEnd.getMinutes();
                const left = (bStartMin / 1440) * 100;
                const width = ((bEndMin - bStartMin) / 1440) * 100;
                if (width <= 0) return null;

                return (
                  <div 
                    key={b.id} 
                    className="absolute h-[38px] top-[14px] rounded-lg bg-[#10201E]/5 border border-[#DDE3E1] px-2 flex flex-col justify-center text-[10px] text-[#10201E] cursor-pointer hover:bg-[#10201E]/10 transition-colors"
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`Booked: ${format(bStart, 'hh:mm a')} - ${format(bEnd, 'hh:mm a')}`}
                  >
                    <span className={`font-bold text-[#667572] truncate whitespace-nowrap overflow-hidden text-ellipsis ${inter}`}>BOOKED</span>
                    <span className="font-mono text-[9px] opacity-75 truncate whitespace-nowrap overflow-hidden text-ellipsis">{format(bStart, 'HH:mm')}–{format(bEnd, 'HH:mm')}</span>
                  </div>
                );
              })}

              {/* Render Selected Preview block */}
              {selWidth > 0 && (
                <div 
                  className={`absolute h-[38px] bottom-[14px] rounded-lg border px-2 flex flex-col justify-center text-[10px] z-10 transition-all ${inter} ${
                    conflict 
                      ? "bg-red-50 border-red-400 text-red-700 animate-pulse" 
                      : "bg-[#0f766e]/15 border-[#0f766e] text-[#0f766e]"
                  }`}
                  style={{ left: `${selLeft}%`, width: `${selWidth}%` }}
                >
                  <span className="font-bold truncate whitespace-nowrap overflow-hidden text-ellipsis">{conflict ? "CONFLICT" : "SELECTED"}</span>
                  <span className="font-mono text-[9px] opacity-90 truncate whitespace-nowrap overflow-hidden text-ellipsis">{fromTime}–{toTime}</span>
                </div>
              )}

              {/* Now Indicator line */}
              {showNow && (
                <div className="absolute top-0 bottom-0 border-l-2 border-[#0f766e] z-20 pointer-events-none flex flex-col justify-start items-center" style={{ left: `${nowPct}%` }}>
                  <span className={`bg-[#0f766e] text-white text-[8px] px-1 rounded font-bold tracking-wider shadow-sm ${inter}`}>NOW</span>
                </div>
              )}
            </div>

            {/* Time labels below timeline */}
            <div className={`flex justify-between mt-2 text-[10px] font-mono text-[#667572]/80 px-1 border-b border-[#DDE3E1]/20 pb-3`}>
              <span>00:00</span>
              <span>03:00</span>
              <span>06:00</span>
              <span>09:00</span>
              <span>12:00</span>
              <span>15:00</span>
              <span>18:00</span>
              <span>21:00</span>
              <span>24:00</span>
            </div>

            {/* Legend */}
            <div className={`flex items-center gap-4 mt-3 text-[10px] font-bold text-[#667572] ${inter}`}>
              <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-[#f4f7f6] border border-[#DDE3E1]"></div> AVAILABLE</div>
              <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-[#10201E]/5 border border-[#DDE3E1]"></div> BOOKED</div>
              <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-[#0f766e]"></div> SELECTED</div>
              {conflict && <div className="flex items-center gap-1.5"><div className="size-2 rounded bg-red-400"></div> CONFLICT</div>}
            </div>
          </div>

          {/* BOOKING INPUT CONTROLS */}
          <div className="flex flex-col gap-5 bg-white rounded-xl border border-[#DDE3E1] p-5 shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
            <h3 className={`text-[15px] font-bold text-[#10201E] ${inter}`}>Book This Resource</h3>
            
            <div className="flex flex-col lg:flex-row gap-4 lg:items-end w-full">
              <div className="flex flex-col gap-1 w-full lg:flex-1">
                <span className={`text-[10px] font-bold text-[#667572] uppercase tracking-wider ${inter}`}>From Time</span>
                <Input 
                  type="time" 
                  value={fromTime} 
                  onChange={e => {
                    setFromTime(e.target.value);
                    setVerifiedRange(null);
                  }} 
                  className={`bg-white border border-[#DDE3E1] h-11 rounded-lg text-[#10201E] text-[13px] ${inter}`}
                />
              </div>

              <div className={`hidden lg:block text-[#667572] pb-3 text-lg ${inter}`}>&rarr;</div>

              <div className="flex flex-col gap-1 w-full lg:flex-1">
                <span className={`text-[10px] font-bold text-[#667572] uppercase tracking-wider ${inter}`}>To Time</span>
                <Input 
                  type="time" 
                  value={toTime} 
                  onChange={e => {
                    setToTime(e.target.value);
                    setVerifiedRange(null);
                  }} 
                  className={`bg-white border border-[#DDE3E1] h-11 rounded-lg text-[#10201E] text-[13px] ${inter}`}
                />
              </div>

              <Button 
                onClick={handleCheckRange} 
                className={`h-11 w-full lg:w-auto px-6 bg-[#061614] hover:bg-[#061614]/90 text-white rounded-lg text-[13px] font-bold ${inter}`}
              >
                Check Availability
              </Button>
            </div>

            {/* RESULTS STATE BANNERS */}
            {conflict && (
              <div className={`mt-2 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in ${inter}`}>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-[14px]">
                    <span>⚠</span> Resource unavailable
                  </div>
                  <p className="text-[13px]">Your selected period overlaps with an existing booking.</p>
                  <p className="text-[12px] font-bold text-red-950 mt-1">
                    Conflict: {format(new Date(conflict.startAt), 'hh:mm a')} &rarr; {format(new Date(conflict.endAt), 'hh:mm a')}
                  </p>
                </div>
                <Button 
                  onClick={() => { setConflict(null); }} 
                  className={`h-9 px-4 bg-red-800 hover:bg-red-900 text-white rounded-lg text-[12px] font-bold self-start md:self-center ${inter}`}
                >
                  Choose Another Time
                </Button>
              </div>
            )}

            {verifiedRange && (
              <div className={`mt-2 p-4 rounded-lg bg-[#0f766e]/5 border border-[#0f766e]/20 text-[#0f766e] flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in ${inter}`}>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-[14px]">
                    <span>✓</span> Resource available
                  </div>
                  <p className="text-[13px] opacity-90">{selectedResource.name} is available for the complete selected period.</p>
                  <p className="text-[12px] font-bold text-[#10201E] mt-1">
                    Requested: {format(verifiedRange.startAt, 'hh:mm a')} &rarr; {format(verifiedRange.endAt, 'hh:mm a')} on {format(selectedDate, 'dd MMM yyyy')}
                  </p>
                </div>
                <Button 
                  onClick={handleConfirmBooking} 
                  className={`h-9 px-5 bg-[#0f766e] hover:bg-[#0f766e]/90 text-white rounded-lg text-[12px] font-bold self-start md:self-center ${inter}`}
                >
                  Confirm Booking
                </Button>
              </div>
            )}

            {success && (
              <div className={`mt-2 p-4 rounded-lg bg-[#0f766e]/10 border border-[#0f766e]/20 text-[#0f766e] animate-in fade-in ${inter}`}>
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
