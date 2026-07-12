"use client";

import { useState } from "react";
import { format, addDays, startOfDay, subDays, setHours, setMinutes } from "date-fns";
import { Search, ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 2, 23)); // 23 Mar 2026
  
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  
  // Timeline state
  const [timelineStart, setTimelineStart] = useState<Date>(startOfDay(new Date(2026, 2, 23)));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [bookings, setBookings] = useState<any[]>([]);
  
  // Booking Selection state
  const [fromTime, setFromTime] = useState("10:00");
  const [toTime, setToTime] = useState("12:00");
  const [fromDate, setFromDate] = useState<Date>(new Date(2026, 2, 23));
  const [toDate, setToDate] = useState<Date>(new Date(2026, 2, 23));
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [conflict, setConflict] = useState<any>(null);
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

  const handleCheckAndBook = async () => {
    if (!selectedResource) return;
    setConflict(null);
    setSuccess(false);
    
    const startAt = parseTime(fromDate, fromTime);
    const endAt = parseTime(toDate, toTime);

    if (startAt >= endAt) {
      toast.error("End time must be after start time");
      return;
    }

    try {
      const res = await fetch("http://localhost:5001/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: selectedResource.tag,
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString()
        })
      });

      if (res.status === 409) {
        const data = await res.json();
        setConflict(data.conflict);
      } else if (res.ok) {
        setSuccess(true);
        fetchAvailability(selectedResource, timelineStart);
      } else {
        toast.error("An error occurred while booking");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to connect to server");
    }
  };

  // Helper for timeline rendering
  const days = Array.from({ length: 7 }).map((_, i) => addDays(timelineStart, i));

  return (
    <div className="flex flex-col gap-8 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Bookings"
          description="Find available resources, explore their schedules, and reserve the time you need."
        />
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="font-[family-name:var(--font-inter)] text-[18px] font-bold text-[#10201E]">Find a Resource</h2>
          <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">Search available resources and check their schedule before booking.</p>
        </div>

        {/* TOOLBAR */}
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-white p-4 rounded-2xl border border-[#10201E]/10 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
            <Input 
              placeholder="Search by name, tag, or location..." 
              className="pl-9 h-11 bg-[#f4f7f6]/50 border-none rounded-xl"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-[180px]">
            <Select value={category} onValueChange={(val) => setCategory(val || "ALL")}>
              <SelectTrigger className="h-11 bg-[#f4f7f6]/50 border-none rounded-xl">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-[200px] relative">
             <CalendarIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
             <Input type="date" value={format(selectedDate, 'yyyy-MM-dd')} onChange={e => setSelectedDate(new Date(e.target.value))} className="pl-9 h-11 bg-[#f4f7f6]/50 border-none rounded-xl" />
          </div>
        </div>

        {/* RESOURCE GRID */}
        {!selectedResource && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            {filteredResources.map(r => (
              <div key={r.id} className="flex flex-col rounded-2xl border border-[#10201E]/10 bg-white p-5 shadow-sm transition-all hover:border-[#0f766e]/30 hover:shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">{r.name}</span>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{r.tag}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 mb-6">
                  <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{r.category}</span>
                  <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">{r.location}</span>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <span className="rounded bg-[#0f766e]/10 px-2 py-0.5 font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider text-[#0f766e] uppercase">AVAILABLE</span>
                  <Button variant="ghost" className="text-[#0f766e] font-semibold text-[13px] hover:bg-[#0f766e]/10 h-8 px-3" onClick={() => handleSelectResource(r)}>
                    SELECT &rarr;
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SCHEDULER & BOOKING */}
        {selectedResource && (
          <div className="flex flex-col gap-10 mt-6 animate-in fade-in slide-in-from-bottom-4">
            
            {/* Selected Resource Header */}
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-bold text-[#667572] tracking-wider uppercase">Resource Availability</span>
                <h3 className="font-[family-name:var(--font-inter)] text-[24px] font-bold text-[#10201E]">{selectedResource.name}</h3>
                <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{selectedResource.tag} &middot; {selectedResource.category}</span>
              </div>
              <Button variant="outline" className="border-[#10201E]/10" onClick={() => setSelectedResource(null)}>Change Resource</Button>
            </div>

            {/* TIMELINE */}
            <div className="flex flex-col bg-white rounded-2xl border border-[#10201E]/10 shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden">
              {/* Timeline Header */}
              <div className="flex items-center justify-between p-4 border-b border-[#10201E]/10 bg-[#f4f7f6]/50">
                <Button variant="ghost" size="sm" onClick={handlePrevWeek} className="gap-2 text-[#667572]">
                  <ChevronLeft className="size-4" /> PREVIOUS 7 DAYS
                </Button>
                <span className="font-[family-name:var(--font-inter)] text-[14px] font-bold text-[#10201E]">
                  {format(timelineStart, 'dd MMM yyyy')} &mdash; {format(addDays(timelineStart, 6), 'dd MMM yyyy')}
                </span>
                <Button variant="ghost" size="sm" onClick={handleNextWeek} className="gap-2 text-[#667572]">
                  NEXT 7 DAYS <ChevronRight className="size-4" />
                </Button>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-6 px-6 py-3 border-b border-[#10201E]/5 text-[11px] font-[family-name:var(--font-jakarta)] font-semibold text-[#667572]">
                <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-[#f4f7f6] border border-[#10201E]/10"></div> AVAILABLE</div>
                <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-[#10201E]/10"></div> BOOKED</div>
                <div className="flex items-center gap-2"><div className="size-2 rounded-full bg-[#0f766e]"></div> SELECTED</div>
              </div>

              {/* Grid */}
              <div className="overflow-x-auto">
                <div className="min-w-[800px] flex p-6 gap-4">
                  {days.map(day => {
                    const dayStart = startOfDay(day);
                    const dayEnd = addDays(dayStart, 1);
                    
                    // Filter bookings for this day
                    const dayBookings = bookings.filter(b => {
                      const bStart = new Date(b.startAt);
                      const bEnd = new Date(b.endAt);
                      return bStart < dayEnd && bEnd > dayStart;
                    });

                    return (
                      <div key={day.toISOString()} className="flex-1 flex flex-col min-w-[120px]">
                        <div className="flex flex-col gap-1 text-center mb-4">
                          <span className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold text-[#10201E] uppercase">{format(day, 'EEE')}</span>
                          <span className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{format(day, 'dd MMM')}</span>
                        </div>
                        
                        {/* 24-hour block container */}
                        <div className="relative h-[480px] bg-[#f4f7f6]/50 rounded-lg border border-[#10201E]/5 overflow-hidden">
                          {/* Hour lines */}
                          {Array.from({ length: 24 }).map((_, h) => (
                            <div key={h} className="absolute w-full border-t border-[#10201E]/5" style={{ top: `${(h/24)*100}%` }}>
                              {h % 6 === 0 && <span className="absolute -top-[9px] left-1 text-[10px] text-[#667572]/50">{h.toString().padStart(2, '0')}:00</span>}
                            </div>
                          ))}

                          {/* Render Booked Blocks */}
                          {dayBookings.map(b => {
                            const bStart = new Date(b.startAt);
                            const bEnd = new Date(b.endAt);
                            
                            const startOffset = Math.max(0, bStart.getTime() - dayStart.getTime());
                            const endOffset = Math.min(24 * 60 * 60 * 1000, bEnd.getTime() - dayStart.getTime());
                            
                            const topPercent = (startOffset / (24 * 60 * 60 * 1000)) * 100;
                            const heightPercent = ((endOffset - startOffset) / (24 * 60 * 60 * 1000)) * 100;

                            return (
                              <div 
                                key={b.id} 
                                className="absolute left-1 right-1 rounded bg-[#10201E]/5 border border-[#10201E]/10 p-1 overflow-hidden"
                                style={{ top: `${topPercent}%`, height: `${heightPercent}%` }}
                                title={`Booked: ${format(bStart, 'HH:mm')} - ${format(bEnd, 'HH:mm')}`}
                              >
                                <span className="font-[family-name:var(--font-jakarta)] text-[9px] font-bold text-[#10201E]/40 uppercase">Booked</span>
                              </div>
                            );
                          })}

                          {/* Render Selected Range (Preview) */}
                          {(() => {
                            const sAt = parseTime(fromDate, fromTime);
                            const eAt = parseTime(toDate, toTime);
                            
                            if (sAt < dayEnd && eAt > dayStart) {
                              const startOffset = Math.max(0, sAt.getTime() - dayStart.getTime());
                              const endOffset = Math.min(24 * 60 * 60 * 1000, eAt.getTime() - dayStart.getTime());
                              const topPercent = (startOffset / (24 * 60 * 60 * 1000)) * 100;
                              const heightPercent = ((endOffset - startOffset) / (24 * 60 * 60 * 1000)) * 100;

                              return (
                                <div 
                                  className="absolute left-1 right-1 rounded bg-[#0f766e]/20 border border-[#0f766e] p-1 overflow-hidden pointer-events-none"
                                  style={{ top: `${topPercent}%`, height: `${heightPercent}%` }}
                                >
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* BOOKING CONTROLS */}
            <div className="flex flex-col gap-6 bg-white rounded-2xl border border-[#10201E]/10 p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              <h3 className="font-[family-name:var(--font-inter)] text-[18px] font-bold text-[#10201E]">Book This Resource</h3>
              
              <div className="flex flex-col lg:flex-row gap-8 lg:items-end">
                <div className="flex flex-col gap-4 flex-1">
                  <span className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold text-[#667572] uppercase">From</span>
                  <div className="flex gap-2">
                    <Input type="date" value={format(fromDate, 'yyyy-MM-dd')} onChange={e => setFromDate(new Date(e.target.value))} className="bg-[#f4f7f6]/50 border-[#10201E]/10 h-11 rounded-xl" />
                    <Input type="time" value={fromTime} onChange={e => setFromTime(e.target.value)} className="bg-[#f4f7f6]/50 border-[#10201E]/10 h-11 rounded-xl" />
                  </div>
                </div>

                <div className="flex flex-col gap-4 flex-1">
                  <span className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold text-[#667572] uppercase">To</span>
                  <div className="flex gap-2">
                    <Input type="date" value={format(toDate, 'yyyy-MM-dd')} onChange={e => setToDate(new Date(e.target.value))} className="bg-[#f4f7f6]/50 border-[#10201E]/10 h-11 rounded-xl" />
                    <Input type="time" value={toTime} onChange={e => setToTime(e.target.value)} className="bg-[#f4f7f6]/50 border-[#10201E]/10 h-11 rounded-xl" />
                  </div>
                </div>

                <Button onClick={handleCheckAndBook} className="h-11 px-8 bg-[#061614] hover:bg-[#061614]/90 text-white rounded-xl font-semibold">
                  CHECK RANGE &amp; BOOK
                </Button>
              </div>

              {/* Status Messages */}
              {conflict && (
                <div className="mt-4 flex flex-col gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 animate-in fade-in">
                  <div className="flex items-center gap-2 font-bold font-[family-name:var(--font-inter)]">
                    <span className="text-[18px]">⚠</span> RESOURCE NOT AVAILABLE FOR THIS RANGE
                  </div>
                  <p className="text-[14px]">An existing reservation overlaps with your selected interval.</p>
                  <p className="text-[13px] opacity-80 mt-1">Conflicting interval: {format(new Date(conflict.startAt), 'dd MMM HH:mm')} &rarr; {format(new Date(conflict.endAt), 'dd MMM HH:mm')}</p>
                </div>
              )}

              {success && (
                <div className="mt-4 flex flex-col gap-2 p-4 rounded-xl bg-[#0f766e]/10 border border-[#0f766e]/20 text-[#0f766e] animate-in fade-in">
                  <div className="flex items-center gap-2 font-bold font-[family-name:var(--font-inter)]">
                    <span className="text-[18px]">✓</span> BOOKING CONFIRMED
                  </div>
                  <p className="text-[14px]">The resource has been reserved successfully for your selected period.</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
