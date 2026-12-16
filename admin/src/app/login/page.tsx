"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useCompany } from "@/components/providers/CompanyProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { fetchCurrentAdmin, loginAdmin } from "@/lib/api/auth";
import { ApiClientError } from "@/lib/api/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const { company } = useCompany();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCurrentAdmin()
      .then(() => {
        if (active) router.replace("/dashboard");
      })
      .catch(() => {
        // Not signed in yet; remain on login screen
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid administrator email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await loginAdmin({
        email: cleanEmail,
        password,
        rememberMe,
      });
      router.replace("/dashboard");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Unable to sign in right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-12">
      {/* Left Architectural Courier Brand Panel */}
      <div className="flex flex-col justify-between bg-charcoal p-8 text-white sm:p-12 lg:col-span-5">
        <BrandLogo variant="dark" size="lg" href="/login" />

        <div className="my-12 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-accent">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected Operations Portal
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back to {company.companyName} Dispatch Control.
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Sign in to oversee live parcel pipelines, inspect real-time
            PostgreSQL shipment statistics, and coordinate customer deliveries.
          </p>

          <div className="rounded-2xl border border-white/10 bg-charcoal-soft p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <PackageCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Shared PostgreSQL Operations Ledger
                </p>
                <p className="text-xs text-zinc-400">
                  HTTP-only JWT session · bcrypt credential verification
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-500">
          © {new Date().getUTCFullYear()} {company.companyName} · Admin Workspace
        </p>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal">
              Admin Sign In
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Enter your administrator credentials to access the dashboard.
            </p>
          </div>

          <Card className="p-6 sm:p-8">
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-4"
              noValidate
            >
              <Input
                id="admin-email"
                type="email"
                label="Email Address"
                placeholder="admin@company.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-password"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-11 w-full rounded-xl border border-border-subtle bg-surface pl-3.5 pr-11 text-sm text-charcoal placeholder:text-zinc-400 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 cursor-pointer rounded-md p-1 text-zinc-400 hover:text-charcoal"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 accent-accent"
                  />
                  Remember me for 7 days
                </label>
                <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                  <Lock className="h-3 w-3" />
                  Secured session
                </span>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="mt-2 w-full"
              >
                <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
