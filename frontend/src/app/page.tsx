import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_#e8eef5_0%,_#f7f5f0_45%,_#ebe4d8_100%)] px-6 py-16">
      <div className="mx-auto w-full max-w-2xl space-y-8 text-center">
        <div className="space-y-3">
          <p className="text-sm font-medium tracking-[0.2em] text-slate-600 uppercase">
            Odoo Hackathon 2026
          </p>
          <h1 className="font-serif text-5xl tracking-tight text-slate-900 sm:text-6xl">
            AssetFlow
          </h1>
          <p className="mx-auto max-w-lg text-base text-slate-600">
            Frontend skeleton (Vercel) · talks to Express API on Render
          </p>
        </div>

        <Card className="border-slate-200/80 bg-white/80 text-left shadow-sm backdrop-blur">
          <CardHeader>
            <CardTitle>Frontend ready for teammates</CardTitle>
            <CardDescription>
              Screens are stubbed. Set <code>NEXT_PUBLIC_API_URL</code> to the
              backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/dashboard" className={cn(buttonVariants())}>
              Open App
            </Link>
            <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
              Login
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
