import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotificationsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Notifications & Activity</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P3 · API: /api/notifications</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
