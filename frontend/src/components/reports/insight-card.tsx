import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface InsightCardProps {
  title: string;
  description: string;
  linkText: string;
  href: string;
  className?: string;
}

export function InsightCard({ title, description, linkText, href, className }: InsightCardProps) {
  return (
    <div className={cn("flex flex-col justify-between rounded-xl border border-[#10201E]/10 bg-white p-5 shadow-none transition-colors hover:border-[#10201E]/20", className)}>
      <div className="flex flex-col gap-2">
        <h4 className="font-[family-name:var(--font-jakarta)] text-[11px] font-semibold uppercase tracking-wider text-[#10201E]">{title}</h4>
        <p className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572] leading-relaxed">
          {description}
        </p>
      </div>
      <Link 
        href={href}
        className="mt-4 flex w-fit items-center gap-1 font-[family-name:var(--font-inter)] text-[13px] font-medium text-[#0f766e] hover:text-[#0f766e]/80"
      >
        {linkText} <ArrowRight className="size-3" />
      </Link>
    </div>
  );
}
