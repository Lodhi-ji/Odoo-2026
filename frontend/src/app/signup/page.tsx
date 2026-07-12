"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { Check, ChevronDown, Eye, EyeOff, Loader2 } from "lucide-react";

type DeptOption = { id: string; name: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

function passwordScore(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState<DeptOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingDepts, setLoadingDepts] = useState(true);

  const score = passwordScore(password);
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  useEffect(() => {
    let cancelled = false;
    async function loadDepartments() {
      try {
        const res = await fetch(`${API_URL}/organization/departments/public`);
        if (!res.ok) throw new Error("Failed to load departments");
        const data = (await res.json()) as DeptOption[];
        if (!cancelled) setDepartments(data);
      } catch {
        if (!cancelled) {
          setError("Could not load departments. Is the API running?");
        }
      } finally {
        if (!cancelled) setLoadingDepts(false);
      }
    }
    void loadDepartments();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Full name is required.");
      return;
    }
    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!departmentId) {
      setError("Please select your department.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!/\d/.test(password)) {
      setError("Password must contain at least one number.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const loggedIn = await signup(name.trim(), email.trim(), password, departmentId);
      router.push(loggedIn.role === "EMPLOYEE" ? "/my-assets" : "/dashboard");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Signup failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "h-11 bg-white text-[#1a1a1a] placeholder:text-slate-400 border-teal-900/10 focus-visible:border-teal-700 focus-visible:ring-teal-700/20";

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      {/* Brand panel — matches login */}
      <section className="relative hidden overflow-hidden bg-[#0c1f24] p-12 text-white md:flex md:flex-col md:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,_rgba(45,140,120,0.45),_transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.4)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.4)_1px,transparent_1px)] [background-size:48px_48px]" />

        <div className="relative">
          <p className="font-[family-name:var(--font-display)] text-3xl">
            AssetFlow
          </p>
          <p className="mt-2 text-sm text-teal-100/70">
            Enterprise asset control
          </p>
        </div>

        <div className="relative space-y-8">
          <p className="max-w-sm text-2xl leading-snug font-[family-name:var(--font-display)] text-teal-50">
            Join your team&apos;s asset workspace in minutes.
          </p>
          <ul className="space-y-3 text-sm text-teal-100/80">
            {[
              "Track assets across every department",
              "Book shared rooms and equipment",
              "Raise maintenance without spreadsheet chase",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-teal-200">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-teal-100/50">
          New accounts start as Employee. Admins assign roles later.
        </p>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center bg-[#eef3f1] px-6 py-12">
        <div className="w-full max-w-md space-y-7">
          <div>
            <p className="mb-3 font-[family-name:var(--font-display)] text-xl text-[#0c1f24] md:hidden">
              AssetFlow
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#0c1f24]">
              Create account
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              You&apos;ll join as an <strong>Employee</strong>. Choose your
              department so assets and requests route correctly.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Shah"
                autoComplete="name"
                disabled={loading}
                className={fieldClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                disabled={loading}
                className={fieldClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <div className="relative">
                <select
                  id="department"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  disabled={loading || loadingDepts}
                  className={cn(
                    "flex h-11 w-full appearance-none rounded-md border border-teal-900/10 bg-white px-3 pr-10 text-sm outline-none",
                    "focus-visible:border-teal-700 focus-visible:ring-3 focus-visible:ring-teal-700/20",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    departmentId ? "text-[#1a1a1a]" : "text-slate-400",
                  )}
                >
                  <option value="">
                    {loadingDepts
                      ? "Loading departments…"
                      : "Select your department"}
                  </option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters + a number"
                  autoComplete="new-password"
                  disabled={loading}
                  className={cn(fieldClass, "pr-10")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {password.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-colors",
                          i < score
                            ? score <= 1
                              ? "bg-red-400"
                              : score === 2
                                ? "bg-amber-400"
                                : "bg-teal-500"
                            : "bg-slate-200",
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    {score <= 1
                      ? "Weak — add length and a number"
                      : score === 2
                        ? "Okay — consider an uppercase letter"
                        : "Strong password"}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm password</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  disabled={loading}
                  className={cn(
                    fieldClass,
                    "pr-10",
                    confirmPassword &&
                      (passwordsMatch
                        ? "border-teal-500 focus-visible:ring-teal-300"
                        : "border-red-400 focus-visible:ring-red-300"),
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  aria-label={
                    showConfirm ? "Hide confirm password" : "Show confirm password"
                  }
                  tabIndex={-1}
                >
                  {showConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {confirmPassword.length > 0 && (
                <p
                  className={cn(
                    "text-xs",
                    passwordsMatch ? "text-teal-700" : "text-red-500",
                  )}
                >
                  {passwordsMatch
                    ? "Passwords match"
                    : "Passwords don't match"}
                </p>
              )}
            </div>

            {error && (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              id="signup-submit"
              disabled={loading || loadingDepts}
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-1 h-11 w-full bg-[#0c1f24] transition-colors hover:bg-[#1a3830]",
                (loading || loadingDepts) && "cursor-not-allowed opacity-70",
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
            <Link
              href="/login"
              className="font-medium text-teal-800 underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
