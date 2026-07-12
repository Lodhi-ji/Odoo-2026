"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

type Allocation = {
  id: string;
  allocatedAt: string;
  expectedReturnDate: string | null;
  returnedAt: string | null;
  isOverdue: boolean;
  user?: {
    id: string;
    name: string;
    email?: string;
    department?: { id: string; name: string } | null;
  } | null;
  department?: { id: string; name: string } | null;
};

type Booking = {
  id: string;
  startAt: string;
  endAt: string;
  status: string;
  user?: {
    id: string;
    name: string;
    department?: { id: string; name: string } | null;
  } | null;
};

type Maintenance = {
  id: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
  raisedBy?: { id: string; name: string } | null;
};

type AssetDetail = {
  id: string;
  name: string;
  assetTag: string;
  status: string;
  condition: string;
  location: string | null;
  isSharedBookable: boolean;
  photoUrl: string | null;
  category?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
};

type AssetDetailResponse = {
  asset: AssetDetail;
  allocations: Allocation[];
  bookings?: Booking[];
  maintenance: Maintenance[];
};

export default function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const canManage =
    user?.role === "ADMIN" || user?.role === "ASSET_MANAGER";
  const isDeptHead = user?.role === "DEPARTMENT_HEAD";

  const [asset, setAsset] = useState<AssetDetail | null>(null);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api<AssetDetailResponse>(`/assets/${id}`);
        if (!cancelled) {
          setAsset(data.asset);
          setAllocations(data.allocations ?? []);
          setBookings(data.bookings ?? []);
          setMaintenance(data.maintenance ?? []);
        }
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load asset");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-slate-500">Loading asset…</div>
    );
  }

  if (!asset) {
    return (
      <div className="py-20 text-center text-sm text-slate-500">Asset not found.</div>
    );
  }

  const active = allocations.find((a) => !a.returnedAt);
  const holder = active?.user?.name ?? active?.department?.name ?? null;

  return (
    <div className="flex w-full flex-col pb-10">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title={asset.name}
          description={`${asset.assetTag} · ${asset.category?.name ?? "—"} · ${asset.location ?? "—"}`}
        />
        <StatusBadge value={asset.status} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-[#10201E]/10 bg-white p-6">
          <div className="mb-6 flex h-48 items-center justify-center overflow-hidden rounded-xl bg-[#eef3f1] text-sm text-slate-500">
            {asset.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={asset.photoUrl}
                alt={asset.name}
                className="h-full w-full object-cover"
              />
            ) : (
              "Asset photo"
            )}
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Tag</dt>
              <dd className="font-mono font-medium">{asset.assetTag}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Current holder</dt>
              <dd className="font-medium">{holder ?? "Unassigned"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Bookable</dt>
              <dd className="font-medium">{asset.isSharedBookable ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Condition</dt>
              <dd className="font-medium">{asset.condition}</dd>
            </div>
          </dl>
        </div>
        {canManage ? (
          <div className="space-y-3 rounded-2xl border border-[#10201E]/10 bg-white p-6">
            <h2 className="text-sm font-semibold tracking-wide text-slate-600 uppercase">
              Actions
            </h2>
            <Link
              href="/allocations"
              className={cn(buttonVariants(), "w-full bg-[#0c1f24]")}
            >
              Allocate / transfer
            </Link>
            <Link
              href="/maintenance"
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              Raise maintenance
            </Link>
            {asset.isSharedBookable ? (
              <Link
                href="/bookings"
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Book this resource
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#10201E]/10 bg-white p-6">
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-slate-600 uppercase">
              History scope
            </h2>
            <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
              {isDeptHead
                ? "Showing allocation and booking history for your department members only."
                : "Full item history."}
            </p>
          </div>
        )}
      </div>

      <section className="mb-6 overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
        <div className="border-b border-[#10201E]/5 px-6 py-4">
          <h2 className="font-[family-name:var(--font-inter)] text-[16px] font-semibold text-[#10201E]">
            Allocation history
          </h2>
          <p className="mt-0.5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
            Who held this asset, when they received it, and when they returned it.
          </p>
        </div>
        {allocations.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-600">No allocation history.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="h-11 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Employee / Holder
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Received
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Expected return
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Returned
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocations.map((a) => (
                <TableRow key={a.id} className="h-14 border-b border-[#10201E]/5">
                  <TableCell className="px-4">
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-[#10201E]">
                        {a.user?.name ?? a.department?.name ?? "Unknown"}
                      </span>
                      <span className="text-[12px] text-[#667572]">
                        {a.user?.department?.name ??
                          a.department?.name ??
                          a.user?.email ??
                          "—"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 text-[14px] text-[#667572]">
                    {formatDateTime(a.allocatedAt)}
                  </TableCell>
                  <TableCell className="px-4 text-[14px] text-[#667572]">
                    {formatDateTime(a.expectedReturnDate)}
                  </TableCell>
                  <TableCell className="px-4 text-[14px] text-[#667572]">
                    {a.returnedAt ? formatDateTime(a.returnedAt) : "—"}
                  </TableCell>
                  <TableCell className="px-4">
                    <StatusBadge
                      value={
                        a.returnedAt
                          ? "RETURNED"
                          : a.isOverdue
                            ? "OVERDUE"
                            : "ACTIVE"
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section className="mb-6 overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
        <div className="border-b border-[#10201E]/5 px-6 py-4">
          <h2 className="font-[family-name:var(--font-inter)] text-[16px] font-semibold text-[#10201E]">
            Booking history
          </h2>
          <p className="mt-0.5 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
            Who booked this resource and for which time window.
          </p>
        </div>
        {bookings.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-600">No booking history.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="h-11 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Booked by
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  From
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Until
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((b) => (
                <TableRow key={b.id} className="h-14 border-b border-[#10201E]/5">
                  <TableCell className="px-4">
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-[#10201E]">
                        {b.user?.name ?? "Unknown"}
                      </span>
                      <span className="text-[12px] text-[#667572]">
                        {b.user?.department?.name ?? "—"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 text-[14px] text-[#667572]">
                    {formatDateTime(b.startAt)}
                  </TableCell>
                  <TableCell className="px-4 text-[14px] text-[#667572]">
                    {formatDateTime(b.endAt)}
                  </TableCell>
                  <TableCell className="px-4">
                    <StatusBadge value={b.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
        <div className="border-b border-[#10201E]/5 px-6 py-4">
          <h2 className="font-[family-name:var(--font-inter)] text-[16px] font-semibold text-[#10201E]">
            Maintenance history
          </h2>
        </div>
        {maintenance.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-600">
            No maintenance tickets for this asset.
          </p>
        ) : (
          <ul className="space-y-3 px-6 py-4 text-sm">
            {maintenance.map((m) => (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#10201E]/5 pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-[#0c1f24]">{m.description}</p>
                  <p className="text-slate-500">
                    {m.raisedBy?.name ?? "—"} · {formatDateTime(m.createdAt)} ·{" "}
                    {m.priority}
                  </p>
                </div>
                <StatusBadge value={m.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
