import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AssetsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Assets</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P2 — Assets / Allocation · API: /api/assets</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
