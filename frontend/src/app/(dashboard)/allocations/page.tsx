import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AllocationsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Allocations & Transfers</h1>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P2 · API: /api/allocations</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
