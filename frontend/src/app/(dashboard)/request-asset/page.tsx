"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, PackagePlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

type Asset = {
  id: string;
  assetTag: string;
  name: string;
  status: string;
  location: string | null;
  category: { id: string; name: string };
};

type AssetRequest = {
  id: string;
  status: string;
  reason: string | null;
  neededFrom: string;
  neededUntil: string;
  createdAt: string;
  asset: {
    id: string;
    assetTag: string;
    name: string;
    status: string;
    category?: { name: string } | null;
  };
};

function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultFrom() {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return toLocalInputValue(d);
}

function defaultUntil() {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setDate(d.getDate() + 1);
  d.setHours(18, 0, 0, 0);
  return toLocalInputValue(d);
}

export default function RequestAssetPage() {
  const { user } = useAuth();
  const isDeptHead = user?.role === "DEPARTMENT_HEAD";
  const [assets, setAssets] = useState<Asset[]>([]);
  const [myRequests, setMyRequests] = useState<AssetRequest[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [reason, setReason] = useState("");
  const [neededFrom, setNeededFrom] = useState(defaultFrom);
  const [neededUntil, setNeededUntil] = useState(defaultUntil);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        status: "AVAILABLE",
        page: "1",
        pageSize: "100",
      });
      if (q.trim()) qs.set("search", q.trim());
      const [assetsRes, requests] = await Promise.all([
        api<{ items: Asset[] }>(`/assets?${qs.toString()}`),
        api<AssetRequest[]>("/allocations/asset-requests?mine=true"),
      ]);
      setAssets(assetsRes.items);
      setMyRequests(requests);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load assets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(search), search ? 300 : 0);
    return () => clearTimeout(t);
  }, [search, load]);

  const pendingByAsset = useMemo(() => {
    const map = new Set(
      myRequests
        .filter((r) => r.status === "REQUESTED")
        .map((r) => r.asset.id),
    );
    return map;
  }, [myRequests]);

  function openRequest(asset: Asset) {
    setSelected(asset);
    setReason("");
    setNeededFrom(defaultFrom());
    setNeededUntil(defaultUntil());
    setOpen(true);
  }

  async function submitRequest() {
    if (!selected) return;
    if (!neededFrom || !neededUntil) {
      toast.error("Please select start and return date/time");
      return;
    }
    if (new Date(neededUntil) <= new Date(neededFrom)) {
      toast.error("Return date/time must be after the start date/time");
      return;
    }

    setSaving(true);
    try {
      await api("/allocations/asset-requests", {
        method: "POST",
        body: JSON.stringify({
          assetId: selected.id,
          reason: reason.trim() || undefined,
          neededFrom: new Date(neededFrom).toISOString(),
          neededUntil: new Date(neededUntil).toISOString(),
        }),
      });
      toast.success("Asset request submitted for approval");
      setOpen(false);
      await load(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        title="Request Asset"
        description={
          isDeptHead
            ? "Browse all available assets and request one with a start and return date/time."
            : "Browse shared/bookable assets and request one with a start and return date/time."
        }
      />

      <div className="relative mt-8 max-w-[420px]">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#667572]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, tag, or location…"
          className="h-11 border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]"
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
        <Table>
          <TableHeader>
            <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
              <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Asset
              </TableHead>
              <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Category
              </TableHead>
              <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Location
              </TableHead>
              <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Status
              </TableHead>
              <TableHead className="text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-[#667572]">
                  Loading available assets…
                </TableCell>
              </TableRow>
            ) : assets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                    No available assets found
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              assets.map((a) => {
                const pending = pendingByAsset.has(a.id);
                return (
                  <TableRow
                    key={a.id}
                    className="h-14 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30"
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                          {a.name}
                        </span>
                        <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                          {a.assetTag}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {a.category?.name ?? "—"}
                    </TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {a.location || "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={a.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => openRequest(a)}
                        className="h-8 gap-1.5 bg-[#061614] font-[family-name:var(--font-inter)] text-[12px] text-white hover:bg-[#061614]/90"
                      >
                        <PackagePlus className="size-3.5" />
                        {pending ? "Requested" : "Request"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-10">
        <h2 className="font-[family-name:var(--font-inter)] text-[18px] font-semibold text-[#10201E]">
          My requests
        </h2>
        <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
          Track approval status and the dates you requested.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white">
          <Table>
            <TableHeader>
              <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Asset
                </TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Needed from
                </TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Return by
                </TableHead>
                <TableHead className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-20 text-center text-[#667572]">
                    No requests yet
                  </TableCell>
                </TableRow>
              ) : (
                myRequests.map((r) => (
                  <TableRow
                    key={r.id}
                    className="h-14 border-b border-[#10201E]/5 hover:bg-[#f4f7f6]/30"
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                          {r.asset.name}
                        </span>
                        <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                          {r.asset.assetTag}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {formatDateTime(r.neededFrom)}
                    </TableCell>
                    <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                      {formatDateTime(r.neededUntil)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={r.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">
              Request asset
            </DialogTitle>
            <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
              {selected
                ? `Request ${selected.name} (${selected.assetTag}) with your booking window.`
                : "Request an available asset."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                  Needed from *
                </Label>
                <Input
                  type="datetime-local"
                  value={neededFrom}
                  onChange={(e) => setNeededFrom(e.target.value)}
                  className="font-[family-name:var(--font-inter)]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                  Return by *
                </Label>
                <Input
                  type="datetime-local"
                  value={neededUntil}
                  onChange={(e) => setNeededUntil(e.target.value)}
                  className="font-[family-name:var(--font-inter)]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                Reason (optional)
              </Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Needed for project / desk setup…"
                className="font-[family-name:var(--font-inter)]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="font-[family-name:var(--font-inter)]"
            >
              Cancel
            </Button>
            <Button
              disabled={saving}
              onClick={() => void submitRequest()}
              className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90"
            >
              {saving ? "Submitting…" : "Submit request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
