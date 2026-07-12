import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function MaintenancePage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Maintenance</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P3 · API: /api/maintenance</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
