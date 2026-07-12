import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const charts = [
  {
    title: "Most used vs idle",
    bars: [
      { label: "Room B2", pct: 82 },
      { label: "Innova", pct: 64 },
      { label: "Projector", pct: 41 },
      { label: "iPad Pro", pct: 18 },
    ],
  },
  {
    title: "Maintenance by category",
    bars: [
      { label: "Electronics", pct: 70 },
      { label: "Vehicles", pct: 35 },
      { label: "Furniture", pct: 12 },
    ],
  },
];

export default function ReportsPage() {
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Reports"
          description="Utilization, maintenance frequency, and department allocation insights."
        />
        <button type="button" className={cn(buttonVariants({ variant: "outline" }))}>
          Export CSV
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {charts.map((chart) => (
          <section
            key={chart.title}
            className="rounded-2xl border border-teal-900/8 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-6 font-[family-name:var(--font-display)] text-xl text-[#0c1f24]">
              {chart.title}
            </h2>
            <div className="space-y-4">
              {chart.bars.map((b) => (
                <div key={b.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{b.label}</span>
                    <span className="tabular-nums text-slate-500">{b.pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#eef3f1]">
                    <div
                      className="h-full rounded-full bg-teal-700"
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-teal-900/8 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl text-[#0c1f24]">
            Booking heatmap · weekdays
          </h2>
          <div className="grid grid-cols-5 gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
              <div key={d} className="text-center">
                <div
                  className="mb-2 flex h-24 items-end justify-center rounded-lg bg-[#eef3f1] p-2"
                >
                  <div
                    className="w-full rounded-md bg-teal-700/80"
                    style={{ height: `${40 + i * 12}%` }}
                  />
                </div>
                <span className="text-xs text-slate-600">{d}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
