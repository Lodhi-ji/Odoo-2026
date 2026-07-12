"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="relative hidden bg-[#0c1f24] p-12 text-white md:flex md:flex-col md:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,_rgba(45,140,120,0.4),_transparent_55%)]" />
        <div className="relative">
          <p className="font-[family-name:var(--font-display)] text-3xl">AssetFlow</p>
          <p className="mt-2 text-sm text-teal-100/70">Enterprise asset control</p>
        </div>
        <p className="relative max-w-sm text-lg leading-relaxed text-teal-50/80">
          Allocate laptops, book rooms, approve repairs — without spreadsheet chaos.
        </p>
      </section>

      <section className="flex items-center justify-center bg-[#eef3f1] px-6 py-16">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#0c1f24]">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your work email. Demo: admin@assetflow.local
            </p>
          </div>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = "/dashboard";
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue="admin@assetflow.local" className="bg-white" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" defaultValue="Password123!" className="bg-white" />
            </div>
            <button type="submit" className={cn(buttonVariants({ size: "lg" }), "w-full bg-[#0c1f24]")}>
              Sign in
            </button>
          </form>
          <div className="flex justify-between text-sm text-slate-600">
            <Link href="/forgot-password" className="hover:underline">
              Forgot password?
            </Link>
            <Link href="/signup" className="hover:underline">
              Create account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
