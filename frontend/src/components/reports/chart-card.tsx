import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
}

export function ChartCard({ title, description, children, className, headerRight }: ChartCardProps) {
  return (
    <section className={cn("flex flex-col rounded-2xl border border-[#10201E]/10 bg-white p-6 shadow-none", className)}>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col">
          <h2 className="font-[family-name:var(--font-inter)] text-lg font-semibold text-[#10201E]">{title}</h2>
          {description && (
            <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">{description}</p>
          )}
        </div>
        {headerRight && <div>{headerRight}</div>}
      </div>
      <div className="flex-1">
        {children}
      </div>
    </section>
  );
}
