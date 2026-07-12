"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { cn, formatRelative } from "@/lib/utils";
import { toast } from "sonner";

type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string | null;
};

export default function NotificationsPage() {
  const [rows, setRows] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api<Notification[]>("/notifications");
        if (!cancelled) setRows(data);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load notifications");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const markAllRead = async () => {
    try {
      await api("/notifications/read-all", { method: "POST" });
      setRows((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to mark all read");
    }
  };

  const markRead = async (id: string) => {
    try {
      await api(`/notifications/${id}/read`, { method: "PATCH" });
      setRows((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to mark as read");
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Notifications"
          description="Assignments, approvals, booking reminders, and overdue alerts."
        />
        <button
          type="button"
          onClick={markAllRead}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Mark all read
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading notifications…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-500">No notifications yet.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((n) => (
            <li
              key={n.id}
              className={cn(
                "rounded-2xl border border-teal-900/8 px-5 py-4 shadow-sm",
                n.isRead ? "bg-white/70" : "bg-white",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <button
                  type="button"
                  className="text-left"
                  onClick={() => {
                    if (!n.isRead) void markRead(n.id);
                  }}
                >
                  <p className="text-[11px] tracking-wide text-teal-800/70 uppercase">
                    {n.type}
                  </p>
                  <p className="mt-1 font-medium text-[#0c1f24]">{n.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                </button>
                <div className="text-right text-xs text-slate-500">
                  <div>{formatRelative(n.createdAt)}</div>
                  {!n.isRead ? (
                    <span className="mt-1 inline-block rounded-full bg-teal-700 px-2 py-0.5 text-[10px] text-white">
                      New
                    </span>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
