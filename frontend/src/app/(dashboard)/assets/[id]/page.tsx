"use client";

import { use } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { mockAssets } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const asset = mockAssets.find((a) => a.id === id) ?? mockAssets[0];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title={asset.name}
          description={`${asset.tag} · ${asset.category} · ${asset.location}`}
        />
        <StatusBadge value={asset.status} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-teal-900/8 bg-white p-6 shadow-sm">
          <div className="mb-6 flex h-48 items-center justify-center rounded-xl bg-[#eef3f1] text-sm text-slate-500">
            Asset photo
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Tag</dt>
              <dd className="font-mono font-medium">{asset.tag}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Holder</dt>
              <dd className="font-medium">{asset.holder ?? "Unassigned"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Bookable</dt>
              <dd className="font-medium">{asset.bookable ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Condition</dt>
              <dd className="font-medium">Good</dd>
            </div>
          </dl>
        </div>
        <div className="space-y-3 rounded-2xl border border-teal-900/8 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold tracking-wide uppercase text-slate-600">
            Actions
          </h2>
          <Link href="/allocations" className={cn(buttonVariants(), "w-full bg-[#0c1f24]")}>
            Allocate / transfer
          </Link>
          <Link href="/maintenance" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            Raise maintenance
          </Link>
          {asset.bookable ? (
            <Link href="/bookings" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
              Book this resource
            </Link>
          ) : null}
        </div>
      </div>

      <section className="mb-6 rounded-2xl border border-teal-900/8 bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-medium">Allocation history</h2>
        <p className="text-sm text-slate-600">
          {asset.holder
            ? `Currently with ${asset.holder}. Full history loads from GET /api/assets/:id.`
            : "No active allocation."}
        </p>
      </section>

      <section className="rounded-2xl border border-teal-900/8 bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-medium">Maintenance history</h2>
        <p className="text-sm text-slate-600">No resolved tickets yet for this asset.</p>
      </section>
    </div>
  );
}
