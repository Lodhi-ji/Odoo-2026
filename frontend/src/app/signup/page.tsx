"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef3f1] px-6 py-16">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-teal-900/10 bg-white p-8 shadow-sm">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#0c1f24]">
            Create account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            New accounts are always <strong>Employee</strong>. An admin promotes roles later.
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
            <Label htmlFor="name">Full name</Label>
            <Input id="name" placeholder="Priya Shah" className="bg-[#eef3f1]/border-0" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@company.com" className="bg-[#eef3f1]/border-0" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="Min 8 characters + a number" className="bg-[#eef3f1]/border-0" />
          </div>
          <button type="submit" className={cn(buttonVariants({ size: "lg" }), "w-full bg-[#0c1f24]")}>
            Create Employee account
          </button>
        </form>
        <p className="text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-teal-800 underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
