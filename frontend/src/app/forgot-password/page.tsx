"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    setLoading(true);
    try {
      const result = await api<{ message: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setSuccess(result.message);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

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

        {success ? (
          <p className="rounded-lg bg-teal-50 px-4 py-3 text-sm text-teal-900">{success}</p>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#eef3f1] border-0"
                autoComplete="email"
              />
            </div>
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className={cn(buttonVariants({ size: "lg" }), "w-full bg-[#0c1f24]")}
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : "Send link"}
            </button>
          </form>
        )}

        <Link href="/login" className="block text-center text-sm text-teal-800 underline">
          Back to login
        </Link>
      </div>
    </main>
  );
}
