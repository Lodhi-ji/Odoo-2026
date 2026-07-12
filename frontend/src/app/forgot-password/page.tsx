"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef3f1] px-6">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-teal-900/10 bg-white p-8 shadow-sm">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#0c1f24]">
            Reset password
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We’ll email a reset link if the account exists.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" className="bg-[#eef3f1] border-0" />
        </div>
        <button type="button" className={cn(buttonVariants({ size: "lg" }), "w-full bg-[#0c1f24]")}>
          Send link
        </button>
        <Link href="/login" className="block text-center text-sm text-teal-800 underline">
          Back to login
        </Link>
      </div>
    </main>
  );
}
