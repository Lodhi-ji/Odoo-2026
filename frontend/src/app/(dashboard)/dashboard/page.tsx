/* eslint-disable @typescript-eslint/no-explicit-any */

import Link from "next/link";
import { Plus, CalendarDays, Wrench, AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RecentActivity } from "@/components/dashboard/recent-activity";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

async function getDashboardData() {
  const baseUrl = `${API_URL}/dashboard`;
  const empty = {
    stats: {
      available: 0,
      allocated: 0,
      maintenanceToday: 0,
      activeBookings: 0,
      pendingTransfers: 0,
      upcomingReturns: 0,
      overdueReturns: 0,
    },
    overdue: [] as unknown[],
    activity: [] as unknown[],
  };

  try {
    // Fail fast if the API is down — don't block the page on a TCP timeout
    const signal = AbortSignal.timeout(4000);
    const [statsRes, overdueRes, activityRes] = await Promise.all([
      fetch(`${baseUrl}/stats`, { cache: "no-store", signal }),
      fetch(`${baseUrl}/overdue-returns`, { cache: "no-store", signal }),
      fetch(`${baseUrl}/activity`, { cache: "no-store", signal }),
    ]);

    if (!statsRes.ok || !overdueRes.ok || !activityRes.ok) return empty;

    const [stats, overdue, activity] = await Promise.all([
      statsRes.json(),
      overdueRes.json(),
      activityRes.json(),
    ]);

    return { stats, overdue, activity };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return empty;
  }
}

export default async function DashboardPage() {
  const { stats, overdue, activity } = await getDashboardData();

  const cards = [
    { label: "Available", value: stats.available },
    { label: "Allocated", value: stats.allocated },
    { label: "Maintenance today", value: stats.maintenanceToday },
    { label: "Active bookings", value: stats.activeBookings },
    { label: "Pending transfers", value: stats.pendingTransfers },
    { label: "Upcoming returns", value: stats.upcomingReturns },
  ];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <PageHeader
          title="Dashboard"
          description="Operational snapshot across assets, bookings, and maintenance."
        />
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 md:gap-3">
          <Link
            href="/assets/new"
            className={cn(
              buttonVariants(),
              "bg-[#061614] text-white hover:bg-[#061614]/90 font-[family-name:var(--font-inter)] text-[13px] md:text-[14px] font-semibold h-[42px] px-3 lg:px-4 shrink-0 flex items-center gap-1.5 md:gap-2"
            )}
          >
            <Plus className="size-4 shrink-0" />
            Register Asset
          </Link>
          <Link
            href="/bookings/new"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "bg-white text-[#10201E] border-[rgba(16,32,30,0.10)] hover:bg-slate-50 font-[family-name:var(--font-inter)] text-[13px] md:text-[14px] font-semibold h-[42px] px-3 lg:px-4 shrink-0 flex items-center gap-1.5 md:gap-2"
            )}
          >
            <CalendarDays className="size-4 shrink-0" />
            Book Resource
          </Link>
          <Link
            href="/maintenance/new"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "bg-white text-[#10201E] border-[rgba(16,32,30,0.10)] hover:bg-slate-50 font-[family-name:var(--font-inter)] text-[13px] md:text-[14px] font-semibold h-[42px] px-3 lg:px-4 shrink-0 flex items-center gap-1.5 md:gap-2"
            )}
          >
            <Wrench className="size-4 shrink-0" />
            Raise Maintenance
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="flex flex-col justify-center rounded-2xl border border-[rgba(16,32,30,0.10)] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
          >
            <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667572]">
              {c.label}
            </p>
            <p className="mt-2 font-[family-name:var(--font-inter)] text-[36px] font-semibold tracking-[-0.04em] text-[#10201E] leading-none">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Overdue Returns Section */}
        <div className="flex flex-col rounded-2xl border border-red-200 bg-[#fff5f5] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-red-100 pb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-5 text-red-600" />
              <h3 className="font-[family-name:var(--font-inter)] text-[16px] font-semibold text-red-900">
                Overdue Returns
              </h3>
              <span className="ml-2 rounded-full bg-red-100 px-2.5 py-0.5 font-[family-name:var(--font-jakarta)] text-[11px] font-bold text-red-700">
                {stats.overdueReturns} OVERDUE
              </span>
            </div>
            <Link
              href="/allocations"
              className="font-[family-name:var(--font-inter)] text-[13px] font-medium text-red-700 hover:text-red-800 hover:underline"
            >
              Review Allocations
            </Link>
          </div>
          
          <ul className="mt-4 flex flex-col gap-3">
            {overdue.map((row: any) => (
              <li
                key={row.tag}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white/60 p-3"
              >
                <div className="flex flex-col">
                  <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-red-950">
                    {row.tag}
                  </span>
                  <span className="font-[family-name:var(--font-inter)] text-[13px] text-red-800/80">
                    {row.holder}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="rounded bg-red-100 px-2 py-1 font-[family-name:var(--font-jakarta)] text-[10px] font-bold tracking-wider text-red-700">
                    {row.days} DAYS LATE
                  </span>
                  <span className="mt-1 font-[family-name:var(--font-inter)] text-[12px] text-red-800/70">
                    Due {new Date(row.due).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </li>
            ))}
            {overdue.length === 0 && (
              <li className="py-4 text-center font-[family-name:var(--font-inter)] text-[14px] text-red-800/60">
                No overdue returns.
              </li>
            )}
          </ul>
        </div>

        {/* Recent Activity */}
        <RecentActivity activities={activity} />
      </div>
    </div>
  );
}
