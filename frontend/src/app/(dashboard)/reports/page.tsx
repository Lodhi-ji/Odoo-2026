import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Reports & Analytics</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P4 · API: /api/reports</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
