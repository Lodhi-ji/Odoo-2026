import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuditsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Asset Audits</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P4 · API: /api/audits</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
