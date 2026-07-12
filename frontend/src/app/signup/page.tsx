"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { Loader2 } from "lucide-react";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) { setError("Full name is required."); return; }
    if (!email.trim()) { setError("Email is required."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (!/\d/.test(password)) { setError("Password must contain at least one number."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);
    try {
      await signup(name.trim(), email.trim(), password);
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Signup failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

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

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Shah"
              autoComplete="name"
              disabled={loading}
              className="text-[#1a1a1a] placeholder:text-slate-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              disabled={loading}
              className="text-[#1a1a1a] placeholder:text-slate-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters + a number"
              autoComplete="new-password"
              disabled={loading}
              className="text-[#1a1a1a] placeholder:text-slate-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              disabled={loading}
              className={cn(
                "text-[#1a1a1a] placeholder:text-slate-400",
                confirmPassword && password !== confirmPassword
                  ? "border-red-400 focus-visible:ring-red-300"
                  : confirmPassword && password === confirmPassword
                  ? "border-teal-500 focus-visible:ring-teal-300"
                  : ""
              )}
            />
            {confirmPassword && password !== confirmPassword && (
              <p className="text-xs text-red-500">Passwords don&apos;t match</p>
            )}
            {confirmPassword && password === confirmPassword && (
              <p className="text-xs text-teal-600">✓ Passwords match</p>
            )}
          </div>

          {error && (
            <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            id="signup-submit"
            disabled={loading}
            className={cn(
              buttonVariants({ size: "lg" }),
              "w-full bg-[#0c1f24] hover:bg-[#1a3830] transition-colors",
              loading && "opacity-70 cursor-not-allowed"
            )}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Creating account…
              </span>
            ) : (
              "Create Employee account"
            )}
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
