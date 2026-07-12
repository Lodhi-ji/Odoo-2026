import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { mockKpis, mockOverdue } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const cards = [
  { label: "Available", value: mockKpis.available },
  { label: "Allocated", value: mockKpis.allocated },
  { label: "Maintenance today", value: mockKpis.maintenanceToday },
  { label: "Active bookings", value: mockKpis.activeBookings },
  { label: "Pending transfers", value: mockKpis.pendingTransfers },
  { label: "Upcoming returns", value: mockKpis.upcomingReturns },
];

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          title="Dashboard"
          description="Operational snapshot across assets, bookings, and maintenance."
        />
        <div className="flex flex-wrap gap-2">
          <Link href="/assets" className={cn(buttonVariants(), "bg-[#0c1f24]")}>
            Register asset
          </Link>
          <Link href="/bookings" className={cn(buttonVariants({ variant: "outline" }))}>
            Book resource
          </Link>
          <Link href="/maintenance" className={cn(buttonVariants({ variant: "outline" }))}>
            Raise maintenance
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-teal-900/8 bg-white/90 px-5 py-4 shadow-sm"
          >
            <p className="text-xs tracking-wide text-slate-500 uppercase">{c.label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[#0c1f24]">
              {c.value}
            </p>
          </div>
        ))}
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 shadow-sm sm:col-span-2 xl:col-span-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs tracking-wide text-rose-700/80 uppercase">Overdue returns</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-4xl text-rose-900">
                {mockKpis.overdueReturns}
              </p>
            </div>
            <Link href="/allocations" className="text-sm font-medium text-rose-800 underline">
              Review allocations
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-rose-200/80">
            {mockOverdue.map((row) => (
              <li key={row.tag} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                <span className="font-medium text-rose-950">
                  {row.tag} · {row.holder}
                </span>
                <span className="text-rose-800">
                  Due {row.due} · {row.days}d late
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
