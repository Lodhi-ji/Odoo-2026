"use client";

import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { mockNotifications } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Notifications"
          description="Assignments, approvals, booking reminders, and overdue alerts."
        />
        <button type="button" className={cn(buttonVariants({ variant: "outline" }))}>
          Mark all read
        </button>
      </div>

      <ul className="space-y-3">
        {mockNotifications.map((n) => (
          <li
            key={n.title + n.when}
            className={cn(
              "rounded-2xl border border-teal-900/8 px-5 py-4 shadow-sm",
              n.read ? "bg-white/70" : "bg-white",
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] tracking-wide text-teal-800/70 uppercase">
                  {n.type}
                </p>
                <p className="mt-1 font-medium text-[#0c1f24]">{n.title}</p>
                <p className="mt-1 text-sm text-slate-600">{n.message}</p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <div>{n.when}</div>
                {!n.read ? (
                  <span className="mt-1 inline-block rounded-full bg-teal-700 px-2 py-0.5 text-[10px] text-white">
                    New
                  </span>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
