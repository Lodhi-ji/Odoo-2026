"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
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
import { mockBookings } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const hours = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

export default function BookingsPage() {
  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Reserve shared rooms and vehicles. Overlapping slots are rejected."
      />

      <div className="mb-8 grid gap-4 rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label>Resource</Label>
          <Input defaultValue="Conference Room B2" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="space-y-2">
          <Label>Start</Label>
          <Input type="datetime-local" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="space-y-2">
          <Label>End</Label>
          <Input type="datetime-local" className="bg-[#eef3f1] border-0" />
        </div>
        <div className="flex items-end">
          <button type="button" className={cn(buttonVariants(), "w-full bg-[#0c1f24]")}>
            Book slot
          </button>
        </div>
      </div>

      <div className="mb-8 overflow-hidden rounded-2xl border border-teal-900/8 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate-600 uppercase">
          Room B2 · today
        </h2>
        <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
          {hours.map((h) => {
            const taken = h === "09:00";
            return (
              <div
                key={h}
                className={cn(
                  "rounded-lg px-2 py-4 text-center text-xs font-medium",
                  taken
                    ? "bg-teal-800 text-white"
                    : "bg-[#eef3f1] text-slate-600",
                )}
              >
                <div>{h}</div>
                <div className="mt-1 opacity-80">{taken ? "Booked" : "Free"}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-teal-900/8 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead>Resource</TableHead>
              <TableHead>When</TableHead>
              <TableHead>Booked by</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockBookings.map((b) => (
              <TableRow key={b.resource + b.start}>
                <TableCell className="font-medium">{b.resource}</TableCell>
                <TableCell>
                  {b.start} – {b.end}
                </TableCell>
                <TableCell>{b.by}</TableCell>
                <TableCell>
                  <StatusBadge value={b.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
