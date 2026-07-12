/* eslint-disable react/no-unescaped-entities */

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, MoreHorizontal, UploadCloud } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

type Category = { id: string; name: string };
type Department = { id: string; name: string };

type AssetRow = {
  id: string;
  assetTag: string;
  name: string;
  status: string;
  location: string | null;
  isSharedBookable: boolean;
  holder: string | null;
  category: Category;
  department: Department | null;
};

type AssetsResponse = {
  items: AssetRow[];
  total: number;
  page: number;
  pageSize: number;
};

const emptyForm = {
  name: "",
  categoryId: "",
  serialNumber: "",
  condition: "GOOD",
  departmentId: "",
  location: "",
  isSharedBookable: false,
};

export default function AssetsPage() {
  const { user } = useAuth();
  const canRegister =
    user?.role === "ADMIN" || user?.role === "ASSET_MANAGER";
  const isDeptHead = user?.role === "DEPARTMENT_HEAD";
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: "1", pageSize: "100" });
      if (q.trim()) qs.set("search", q.trim());
      const [assetsRes, cats, depts] = await Promise.all([
        api<AssetsResponse>(`/assets?${qs.toString()}`),
        api<Category[]>("/organization/categories"),
        api<Department[]>("/organization/departments"),
      ]);
      setAssets(assetsRes.items);
      setCategories(cats.map((c) => ({ id: c.id, name: c.name })));
      setDepartments(depts.map((d) => ({ id: d.id, name: d.name })));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load assets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load(search);
    }, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [search, load]);

  const stats = useMemo(() => {
    const available = assets.filter((a) => a.status === "AVAILABLE").length;
    const allocated = assets.filter((a) => a.status === "ALLOCATED").length;
    const maintenance = assets.filter(
      (a) => a.status === "UNDER_MAINTENANCE",
    ).length;
    return [
      { label: "Total Assets", value: assets.length },
      { label: "Available", value: available },
      { label: "Allocated", value: allocated },
      { label: "Maintenance", value: maintenance },
    ];
  }, [assets]);

  async function handleRegister() {
    if (!form.name.trim() || !form.categoryId) {
      toast.error("Name and category are required");
      return;
    }
    setSaving(true);
    try {
      await api("/assets", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          categoryId: form.categoryId,
          serialNumber: form.serialNumber.trim() || undefined,
          condition: form.condition,
          departmentId: form.departmentId || undefined,
          location: form.location.trim() || undefined,
          isSharedBookable: form.isSharedBookable,
        }),
      });
      toast.success("Asset registered");
      setForm(emptyForm);
      setSheetOpen(false);
      await load(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to register asset");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Assets"
          description={
            isDeptHead
              ? "Browse assets and open any item to see holdings by your department members."
              : "Register assets and open any item to see its complete allocate / return and booking history."
          }
        />

        {canRegister ? (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger
            render={
              <Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />
            }
          >
            <Plus className="size-4" /> Register Asset
          </SheetTrigger>
          <SheetContent
            className="flex w-full flex-col gap-0 border-l border-[#10201E]/10 p-0 sm:max-w-md"
            side="right"
          >
            <SheetHeader className="border-b border-[#10201E]/10 px-6 py-5 text-left">
              <SheetTitle className="font-[family-name:var(--font-inter)] text-xl font-semibold text-[#10201E]">
                Register Asset
              </SheetTitle>
              <SheetDescription className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                Add a new physical asset to the organization's inventory.
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                    Asset Image
                  </Label>
                  <div className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#10201E]/15 bg-[#f4f7f6]/50 p-6 transition-colors hover:border-[#10201E]/30 hover:bg-[#f4f7f6]">
                    <UploadCloud className="mb-2 size-6 text-[#667572]" />
                    <span className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                      Click to upload asset image
                    </span>
                    <span className="mt-1 font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
                      PNG, JPG up to 5MB
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="name"
                    className="font-[family-name:var(--font-inter)] text-[13px]"
                  >
                    Asset Name *
                  </Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder='MacBook Pro 14"'
                    className="h-10 bg-white font-[family-name:var(--font-inter)]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="category"
                    className="font-[family-name:var(--font-inter)] text-[13px]"
                  >
                    Category *
                  </Label>
                  <select
                    id="category"
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="serial"
                      className="font-[family-name:var(--font-inter)] text-[13px]"
                    >
                      Serial Number
                    </Label>
                    <Input
                      id="serial"
                      value={form.serialNumber}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          serialNumber: e.target.value,
                        }))
                      }
                      placeholder="SN-001"
                      className="h-10 bg-white font-[family-name:var(--font-inter)]"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="condition"
                      className="font-[family-name:var(--font-inter)] text-[13px]"
                    >
                      Condition
                    </Label>
                    <select
                      id="condition"
                      value={form.condition}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, condition: e.target.value }))
                      }
                      className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                    >
                      <option value="NEW">New</option>
                      <option value="GOOD">Good</option>
                      <option value="FAIR">Fair</option>
                      <option value="POOR">Poor</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="department"
                    className="font-[family-name:var(--font-inter)] text-[13px]"
                  >
                    Department
                  </Label>
                  <select
                    id="department"
                    value={form.departmentId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, departmentId: e.target.value }))
                    }
                    className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="location"
                    className="font-[family-name:var(--font-inter)] text-[13px]"
                  >
                    Location
                  </Label>
                  <Input
                    id="location"
                    value={form.location}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, location: e.target.value }))
                    }
                    placeholder="Floor 2"
                    className="h-10 bg-white font-[family-name:var(--font-inter)]"
                  />
                </div>

                <div className="flex items-start gap-3 pt-2">
                  <Checkbox
                    id="bookable"
                    checked={form.isSharedBookable}
                    onCheckedChange={(checked) =>
                      setForm((f) => ({
                        ...f,
                        isSharedBookable: checked === true,
                      }))
                    }
                    className="mt-0.5 size-4 rounded border-[#10201E]/20"
                  />
                  <div className="flex flex-col">
                    <Label
                      htmlFor="bookable"
                      className="cursor-pointer font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]"
                    >
                      Shared / Bookable
                    </Label>
                    <span className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
                      Visible and requestable by employees. Leave unchecked for
                      department heads only.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <SheetFooter className="flex flex-row items-center justify-end gap-3 border-t border-[#10201E]/10 px-6 py-4 sm:flex-row sm:space-x-0">
              <Button
                variant="outline"
                onClick={() => setSheetOpen(false)}
                className="h-10 border-[#10201E]/10 px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E]"
              >
                Cancel
              </Button>
              <Button
                disabled={saving}
                onClick={() => void handleRegister()}
                className="h-10 bg-[#061614] px-5 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90"
              >
                {saving ? "Saving..." : "Register Asset"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        ) : null}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="flex flex-col justify-center rounded-[14px] border border-[#10201E]/10 bg-white p-4 shadow-none"
          >
            <p className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667572]">
              {stat.label}
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-inter)] text-[28px] font-semibold leading-none tracking-tight text-[#10201E]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-[400px] flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#667572]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets..."
            className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]"
          />
        </div>
      </div>

      <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
              <TableHead className="w-[30%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Asset
              </TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Category
              </TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Status
              </TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Location
              </TableHead>
              <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Holder
              </TableHead>
              <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    Loading assets...
                  </p>
                </TableCell>
              </TableRow>
            ) : assets.length > 0 ? (
              assets.map((a) => (
                <TableRow
                  key={a.id}
                  className="h-16 border-b border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
                >
                  <TableCell className="font-[family-name:var(--font-inter)]">
                    <div className="flex flex-col">
                      <Link
                        href={`/assets/${a.id}`}
                        className="text-[14px] font-semibold text-[#10201E] hover:underline"
                      >
                        {a.name}
                      </Link>
                      <span className="mt-0.5 text-[13px] text-[#667572]">
                        {a.assetTag}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    {a.category?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge value={a.status} />
                  </TableCell>
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    {a.location || "—"}
                  </TableCell>
                  <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    {a.holder || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-[#667572]"
                          />
                        }
                      >
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="font-[family-name:var(--font-inter)]"
                      >
                        <DropdownMenuItem
                          render={<Link href={`/assets/${a.id}`} />}
                        >
                          View Asset
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={<Link href="/allocations" />}
                        >
                          Allocate Asset
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={<Link href="/maintenance" />}
                        >
                          Raise Maintenance
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center text-center">
                    <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                      No assets registered yet
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                      Register your first asset to begin tracking its lifecycle.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
