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

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim()) { setError("Email is required."); return; }
    if (!password) { setError("Password is required."); return; }

    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      {/* Left panel */}
      <section className="relative hidden bg-[#0c1f24] p-12 text-white md:flex md:flex-col md:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,_rgba(45,140,120,0.4),_transparent_55%)]" />
        <div className="relative">
          <p className="font-[family-name:var(--font-display)] text-3xl">AssetFlow</p>
          <p className="mt-2 text-sm text-teal-100/70">Enterprise asset control</p>
        </div>
        <div className="relative space-y-6">
          <p className="max-w-sm text-lg leading-relaxed text-teal-50/80">
            Allocate laptops, book rooms, approve repairs — without spreadsheet chaos.
          </p>
          {/* Demo credentials hint */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm space-y-1">
            <p className="font-semibold text-teal-300 mb-2">Demo accounts (Password: Password123!)</p>
            <p className="text-teal-50/70"><span className="text-white font-medium">Admin:</span> admin@assetflow.local</p>
            <p className="text-teal-50/70"><span className="text-white font-medium">Manager:</span> manager@assetflow.local</p>
            <p className="text-teal-50/70"><span className="text-white font-medium">Employee:</span> priya@assetflow.local</p>
          </div>
        </div>
      </section>

      {/* Right panel */}
      <section className="flex items-center justify-center bg-[#eef3f1] px-6 py-16">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#0c1f24]">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your work email to continue.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="bg-white text-[#1a1a1a] placeholder:text-slate-400"
                autoComplete="email"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-white text-[#1a1a1a] placeholder:text-slate-400"
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            {error && (
              <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              id="login-submit"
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
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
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
