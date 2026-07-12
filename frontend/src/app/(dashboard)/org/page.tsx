import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OrgPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl text-slate-900">Organization Setup</h1>
      <p className="text-sm text-slate-600">
        Admin only — Departments · Categories · Employee Directory (promote roles)
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton</CardTitle>
          <CardDescription>Owner: P1 — Auth / Org Setup</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
