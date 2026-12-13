"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Building2,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  User,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, employerProfile, loading, logout } = useAuth();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [registerMenuOpen, setRegisterMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast({
      type: "success",
      title: "Signed out",
      description: "You have been logged out securely.",
    });
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (href: string) =>
    cn(
      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
      pathname === href || (href !== "/" && pathname.startsWith(href + "/"))
        ? "bg-blue-50 text-blue-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm shadow-blue-600/20 group-hover:scale-105 transition-transform">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-lg font-bold tracking-tight text-slate-900 leading-none">
              Jobs&amp;Talentz
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mt-0.5">
              Career Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1">
          <Link href="/jobs" className={navLinkClass("/jobs")}>
            <Search className="h-4 w-4" />
            Browse Jobs
          </Link>

          {user?.role === "job_seeker" && (
            <>
              <Link
                href="/dashboard/job-seeker"
                className={navLinkClass("/dashboard/job-seeker")}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                href="/dashboard/job-seeker/applications"
                className={navLinkClass("/dashboard/job-seeker/applications")}
              >
                <FileText className="h-4 w-4" />
                Track Applications
              </Link>
              <Link
                href="/profile/job-seeker"
                className={navLinkClass("/profile/job-seeker")}
              >
                <User className="h-4 w-4" />
                My Profile &amp; CV
              </Link>
            </>
          )}

          {user?.role === "employer" && (
            <>
              <Link
                href="/dashboard/employer"
                className={navLinkClass("/dashboard/employer")}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link href="/employer/jobs/new" className={navLinkClass("/employer/jobs/new")}>
                <PlusCircle className="h-4 w-4" />
                Post a Job
              </Link>
              <Link href="/employer/jobs" className={navLinkClass("/employer/jobs")}>
                <Briefcase className="h-4 w-4" />
                Manage Jobs
              </Link>
              <Link
                href="/employer/applications"
                className={navLinkClass("/employer/applications")}
              >
                <FileText className="h-4 w-4" />
                Applicants
              </Link>
              <Link href="/profile/employer" className={navLinkClass("/profile/employer")}>
                <Building2 className="h-4 w-4" />
                Company Profile
              </Link>
            </>
          )}

          <Link href="/about" className={navLinkClass("/about")}>
            About
          </Link>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden xl:flex items-center gap-3">
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-900 max-w-[140px] truncate">
                    {user.role === "employer" && employerProfile
                      ? employerProfile.companyName
                      : user.fullName}
                  </p>
                  <p className="text-[10px] font-medium text-slate-500">
                    {user.role === "employer" ? "Employer" : "Job Seeker"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Sign In
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setRegisterMenuOpen((v) => !v)}
                  onBlur={() => setTimeout(() => setRegisterMenuOpen(false), 180)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Create Account
                  <ChevronDown className="h-4 w-4" />
                </button>
                {registerMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
                    <Link
                      href="/register/job-seeker"
                      onClick={() => setRegisterMenuOpen(false)}
                      className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-slate-50 transition-colors"
                    >
                      <User className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Job Seeker</p>
                        <p className="text-xs text-slate-500">
                          Upload CV, apply &amp; track status
                        </p>
                      </div>
                    </Link>
                    <Link
                      href="/register/employer"
                      onClick={() => setRegisterMenuOpen(false)}
                      className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-slate-50 transition-colors"
                    >
                      <Building2 className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Employer</p>
                        <p className="text-xs text-slate-500">
                          Post jobs &amp; review applicants
                        </p>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="xl:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5">
          <Link
            href="/jobs"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Search className="h-4 w-4" />
            Browse Jobs
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            About Jobs&amp;Talentz
          </Link>

          {user?.role === "job_seeker" && (
            <>
              <div className="my-2 border-t border-slate-100" />
              <Link
                href="/dashboard/job-seeker"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                Job Seeker Dashboard
              </Link>
              <Link
                href="/dashboard/job-seeker/applications"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <FileText className="h-4 w-4" />
                Application Tracking
              </Link>
              <Link
                href="/profile/job-seeker"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User className="h-4 w-4" />
                My Profile &amp; CV
              </Link>
            </>
          )}

          {user?.role === "employer" && (
            <>
              <div className="my-2 border-t border-slate-100" />
              <Link
                href="/dashboard/employer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                Employer Dashboard
              </Link>
              <Link
                href="/employer/jobs/new"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <PlusCircle className="h-4 w-4" />
                Post a Job
              </Link>
              <Link
                href="/employer/jobs"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Briefcase className="h-4 w-4" />
                Manage Job Listings
              </Link>
              <Link
                href="/employer/applications"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <FileText className="h-4 w-4" />
                Review Applications
              </Link>
              <Link
                href="/profile/employer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Building2 className="h-4 w-4" />
                Company Profile
              </Link>
            </>
          )}

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Logout ({user.fullName})
              </button>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/register/job-seeker"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Register as Job Seeker
                </Link>
                <Link
                  href="/register/employer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Register as Employer
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
