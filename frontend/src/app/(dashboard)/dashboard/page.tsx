import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function ScreenShell({
  title,
  owner,
  description,
}: {
  title: string;
  owner: string;
  description: string;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Skeleton — ready for implementation</CardTitle>
          <CardDescription>
            Suggested owner: <strong>{owner}</strong>. Wire this page to{" "}
            <code className="text-xs">NEXT_PUBLIC_API_URL</code> backend routes.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ScreenShell
      title="Dashboard"
      owner="P4 — Reports / Dashboard"
      description="KPI cards: available, allocated, maintenance today, bookings, transfers, overdue returns."
    />
  );
}
