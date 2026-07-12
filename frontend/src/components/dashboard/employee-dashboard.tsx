"use client";

import { useAuth } from "@/lib/auth";
import { Calendar, PackageCheck, Wrench, AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { mockAssets, mockAllocations, mockBookings } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

const mockEmployeeRequests = [
  {
    id: "REQ-1042",
    type: "RETURN REQUEST",
    asset: "MacBook Pro 14\"",
    submittedOn: "12 Jul 2026",
    status: "PENDING",
  },
  {
    id: "REQ-1041",
    type: "MAINTENANCE REQUEST",
    asset: "Dell Monitor 27\"",
    submittedOn: "11 Jul 2026",
    status: "IN PROGRESS",
  },
];

export function EmployeeDashboard() {
  const { user } = useAuth();
  
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
  const firstName = user?.name ? user.name.split(" ")[0] : "Employee";

  // Filter My Assets
  const myAssets = mockAssets.filter((a) => a.holder === user?.name);
  
  // Calculate due dates and enriched data
  const myActiveAssets = myAssets.map(asset => {
    const allocation = mockAllocations.find(al => al.tag === asset.tag);
    
    // Default dates if no allocation mock found
    const allocatedOn = allocation ? allocation.allocated : "01 Jun 2026";
    const dueDate = allocation ? allocation.due : "24 Jul 2026";
    
    // Calculate days remaining (mock logic)
    const due = new Date(dueDate);
    const today = new Date("2026-07-12"); // Fixed mock current date
    const diffTime = due.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return {
      ...asset,
      allocatedOn,
      dueDate,
      daysRemaining,
    };
  }).sort((a, b) => a.daysRemaining - b.daysRemaining);

  // Filter Bookings
  const myUpcomingBookings = mockBookings
    .filter(b => b.by === user?.name && b.status === "CONFIRMED")
    .slice(0, 3);

  // Attention Required Logic
  const overdueAssets = myActiveAssets.filter(a => a.daysRemaining < 0);
  const dueSoonAssets = myActiveAssets.filter(a => a.daysRemaining >= 0 && a.daysRemaining <= 7);
  
  const hasAttention = overdueAssets.length > 0 || dueSoonAssets.length > 0;

  return (
    <div className="flex flex-col gap-10 w-full pb-10">
      
      {/* HEADER */}
      <div className="flex flex-col gap-1">
        <h1 className="font-[family-name:var(--font-inter)] text-3xl font-bold tracking-tight text-[#10201E]">
          {greeting}, {firstName}
        </h1>
        <p className="font-[family-name:var(--font-inter)] text-[15px] text-[#667572]">
          Manage your assigned assets, bookings, and requests.
        </p>
      </div>

      {/* QUICK ACTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Book Resource */}
        <Link href="/bookings/new" className="group flex flex-col justify-between rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-sm transition-all hover:border-[#0f766e]/30 hover:shadow-md hover:ring-1 hover:ring-[#0f766e]/30">
          <div className="flex flex-col gap-4">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#f4f7f6] text-[#0f766e] transition-colors group-hover:bg-[#0f766e]/10">
              <Calendar className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">BOOK A RESOURCE</h3>
              <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572] leading-relaxed">
                Reserve rooms, vehicles, and shared resources.
              </p>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-1.5 font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#0f766e]">
            Book Resource <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* Return Asset */}
        <Link href="/requests" className="group flex flex-col justify-between rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-sm transition-all hover:border-[#0f766e]/30 hover:shadow-md hover:ring-1 hover:ring-[#0f766e]/30">
          <div className="flex flex-col gap-4">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#f4f7f6] text-[#0f766e] transition-colors group-hover:bg-[#0f766e]/10">
              <PackageCheck className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">RETURN AN ASSET</h3>
              <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572] leading-relaxed">
                Request the return of your assigned asset.
              </p>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-1.5 font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#0f766e]">
            Request Return <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* Report Issue */}
        <Link href="/requests" className="group flex flex-col justify-between rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-sm transition-all hover:border-[#0f766e]/30 hover:shadow-md hover:ring-1 hover:ring-[#0f766e]/30">
          <div className="flex flex-col gap-4">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#f4f7f6] text-[#0f766e] transition-colors group-hover:bg-[#0f766e]/10">
              <Wrench className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">REPORT AN ISSUE</h3>
              <p className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572] leading-relaxed">
                Report damage or maintenance issues.
              </p>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-1.5 font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#0f766e]">
            Report Issue <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </div>

      {/* ATTENTION REQUIRED */}
      {hasAttention && (
        <div className="flex flex-col rounded-2xl border border-red-200 bg-[#fff5f5] p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="size-5 text-red-600" />
            <h3 className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold tracking-[0.1em] text-red-900 uppercase">
              ATTENTION REQUIRED
            </h3>
          </div>
          <div className="flex flex-col gap-3">
            {overdueAssets.map(asset => (
              <div key={asset.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-white/80 p-4 border border-red-100">
                <div className="flex items-center gap-3">
                  <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-red-900">
                    <span className="font-bold">{asset.name}</span> is overdue by {Math.abs(asset.daysRemaining)} days.
                  </span>
                </div>
                <Link href="/requests" className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-red-700 hover:text-red-800 flex items-center gap-1">
                  Request Return <ArrowRight className="size-4" />
                </Link>
              </div>
            ))}
            {dueSoonAssets.map(asset => (
              <div key={asset.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-white/80 p-4 border border-amber-200/50">
                <div className="flex items-center gap-3">
                  <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-amber-900">
                    <span className="font-bold">{asset.name}</span> is due in {asset.daysRemaining} days.
                  </span>
                </div>
                <Link href="/requests" className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1">
                  Request Return <ArrowRight className="size-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MY ACTIVE ASSETS */}
      <div className="flex flex-col gap-4 mt-2">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold tracking-[0.1em] text-[#10201E] uppercase">
            MY ACTIVE ASSETS
          </h2>
          <Link href="/assets" className="font-[family-name:var(--font-inter)] text-[13px] font-bold text-[#0f766e] hover:underline flex items-center gap-1">
            VIEW ALL <ArrowRight className="size-3" />
          </Link>
        </div>

        {myActiveAssets.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#10201E]/10 bg-white p-12 text-center">
            <h3 className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">NO ACTIVE ASSETS</h3>
            <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
              You currently have no assets assigned to you.
            </p>
            <Link href="/bookings/new" className="mt-6 flex items-center gap-2 rounded-full bg-[#0f766e] px-5 py-2.5 font-[family-name:var(--font-inter)] text-[13px] font-bold text-white hover:bg-[#0f766e]/90 transition-colors">
              Book a Resource
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {myActiveAssets.slice(0, 3).map((asset) => (
              <div key={asset.id} className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-sm hover:border-[#10201E]/20 transition-colors">
                
                <div className="flex flex-col gap-1 w-full lg:w-1/3">
                  <div className="flex items-center gap-3">
                    <span className="font-[family-name:var(--font-inter)] text-[16px] font-bold text-[#10201E]">{asset.name}</span>
                    <span className="rounded-full bg-[#0f766e]/10 px-2 py-0.5 font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider text-[#0f766e] uppercase">ALLOCATED</span>
                  </div>
                  <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572]">
                    {asset.tag} · {asset.category}
                  </span>
                </div>

                <div className="flex items-center justify-between lg:justify-start gap-8 w-full lg:w-1/2">
                  <div className="flex flex-col gap-1 min-w-[100px]">
                    <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider text-[#667572] uppercase">Allocated On</span>
                    <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">{asset.allocatedOn}</span>
                  </div>
                  <div className={cn(
                    "flex flex-col gap-1 min-w-[120px] rounded-lg px-3 py-1.5 -ml-3",
                    asset.daysRemaining < 0 ? "bg-red-50" : asset.daysRemaining <= 7 ? "bg-amber-50" : "bg-transparent"
                  )}>
                    <span className={cn(
                      "font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider uppercase",
                      asset.daysRemaining < 0 ? "text-red-700" : asset.daysRemaining <= 7 ? "text-amber-700" : "text-[#667572]"
                    )}>Due Date</span>
                    <span className={cn(
                      "font-[family-name:var(--font-inter)] text-[14px] font-bold",
                      asset.daysRemaining < 0 ? "text-red-900" : asset.daysRemaining <= 7 ? "text-amber-900" : "text-[#10201E]"
                    )}>{asset.dueDate}</span>
                  </div>
                  <div className="hidden sm:flex flex-col gap-1">
                    <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider text-[#667572] uppercase">Time Remaining</span>
                    <span className={cn(
                      "font-[family-name:var(--font-inter)] text-[14px] font-bold",
                      asset.daysRemaining < 0 ? "text-red-700" : asset.daysRemaining <= 7 ? "text-amber-700" : "text-[#0f766e]"
                    )}>
                      {asset.daysRemaining < 0 ? `${Math.abs(asset.daysRemaining)} DAYS OVERDUE` : `${asset.daysRemaining} DAYS`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end w-full lg:w-auto">
                  <Link href={`/assets`} className="font-[family-name:var(--font-inter)] text-[12px] font-bold text-[#10201E] hover:text-[#0f766e] flex items-center gap-1 uppercase tracking-wider">
                    VIEW ASSET <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECONDARY DASHBOARD SECTION (2 COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
        
        {/* UPCOMING BOOKINGS */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold tracking-[0.1em] text-[#10201E] uppercase">
              UPCOMING BOOKINGS
            </h2>
          </div>
          <div className="flex flex-col rounded-2xl border border-[#10201E]/10 bg-white shadow-sm overflow-hidden">
            {myUpcomingBookings.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">No upcoming bookings.</p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-[#10201E]/5">
                {myUpcomingBookings.map((b, i) => (
                  <div key={i} className="flex flex-col gap-2 p-5 hover:bg-[#f4f7f6]/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-inter)] text-[15px] font-bold text-[#10201E]">{b.resource}</span>
                      <span className="rounded bg-[#0f766e]/10 px-2 py-0.5 font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider text-[#0f766e] uppercase">{b.status}</span>
                    </div>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572]">
                      12 Jul 2026 · {b.start.replace('Today ', '')} – {b.end}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="border-t border-[#10201E]/5 p-4 bg-gray-50/50">
              <Link href="/bookings" className="font-[family-name:var(--font-inter)] text-[12px] font-bold text-[#0f766e] hover:underline flex items-center gap-1 uppercase tracking-wider">
                VIEW ALL BOOKINGS <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* MY REQUESTS */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-jakarta)] text-[12px] font-bold tracking-[0.1em] text-[#10201E] uppercase">
              MY REQUESTS
            </h2>
          </div>
          <div className="flex flex-col rounded-2xl border border-[#10201E]/10 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-col divide-y divide-[#10201E]/5">
              {mockEmployeeRequests.map(r => (
                <div key={r.id} className="flex flex-col gap-2 p-5 hover:bg-[#f4f7f6]/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-bold tracking-[0.05em] text-[#667572] uppercase">{r.type}</span>
                    <span className={cn(
                      "rounded-full px-2 py-0.5 font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider uppercase",
                      r.status === "PENDING" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                    )}>{r.status}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-[family-name:var(--font-inter)] text-[15px] font-bold text-[#10201E]">{r.asset}</span>
                    <span className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#667572]">Submitted {r.submittedOn}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#10201E]/5 p-4 bg-gray-50/50">
              <Link href="/requests" className="font-[family-name:var(--font-inter)] text-[12px] font-bold text-[#0f766e] hover:underline flex items-center gap-1 uppercase tracking-wider">
                VIEW ALL REQUESTS <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
