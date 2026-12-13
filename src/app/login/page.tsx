"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, LogIn, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const { refreshAuth } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }

      await refreshAuth();
      showToast({
        type: "success",
        title: `Welcome back, ${data.user.fullName}`,
        description: "Signed in securely.",
      });
      const safeNext =
        nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")
          ? nextUrl
          : data.redirectTo;
      router.push(safeNext || "/");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-slate-900">
              Sign In
            </h1>
            <p className="text-sm text-slate-500">
              Access your Job Seeker or Employer account.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Access for Capstone Review */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2.5">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Quick Demo Accounts
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setEmail("chukwuemeka.obi@example.com");
                setPassword("Seeker123!");
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left hover:border-blue-300 transition-colors cursor-pointer"
            >
              <p className="text-xs font-bold text-slate-900">Demo Job Seeker</p>
              <p className="text-[11px] text-slate-500 truncate">
                chukwuemeka.obi@example.com
              </p>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setEmail("hr@nairaflow.ng");
                setPassword("Employer123!");
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left hover:border-indigo-300 transition-colors cursor-pointer"
            >
              <p className="text-xs font-bold text-slate-900">Demo Employer</p>
              <p className="text-[11px] text-slate-500 truncate">hr@nairaflow.ng</p>
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register/job-seeker"
            className="font-semibold text-blue-600 hover:underline"
          >
            Job Seeker Sign Up
          </Link>{" "}
          or{" "}
          <Link
            href="/register/employer"
            className="font-semibold text-indigo-600 hover:underline"
          >
            Employer Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14 text-center text-sm text-slate-500">
          Loading sign in form...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
