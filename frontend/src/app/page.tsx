import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0c1f24] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,_rgba(45,140,120,0.35),_transparent_45%),radial-gradient(ellipse_at_80%_0%,_rgba(232,196,140,0.15),_transparent_40%)]" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.4)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.4)_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-20">
        <p className="mb-4 text-xs font-medium tracking-[0.25em] text-teal-200/80 uppercase">
          Odoo Hackathon 2026
        </p>
        <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-[1.05] tracking-tight md:text-7xl">
          AssetFlow
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-teal-50/75 md:text-lg">
          Track who holds what, book shared resources without overlaps, and run
          maintenance and audits — one ERP for every physical asset.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-teal-400 text-teal-950 hover:bg-teal-300",
            )}
          >
            Enter workspace
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "border-white/25 bg-transparent text-white hover:bg-white/10",
            )}
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
