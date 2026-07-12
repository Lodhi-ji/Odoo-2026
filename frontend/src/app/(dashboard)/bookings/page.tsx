import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function BookingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Resource Booking</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P3 · API: /api/bookings</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
