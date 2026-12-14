import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileCheck2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { JOB_CATEGORIES } from "@/lib/constants";
import { JobCard, type JobCardData } from "@/components/JobCard";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";

interface OverviewCompany {
  id: string;
  companyName: string;
  industry: string;
  location: string;
  companySize: string;
  openCount: number;
}

export function HomePage() {
  const navigate = useNavigate();
  const [searchQ, setSearchQ] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [openJobsCount, setOpenJobsCount] = useState(0);
  const [companiesCount, setCompaniesCount] = useState(0);
  const [featuredJobs, setFeaturedJobs] = useState<JobCardData[]>([]);
  const [companies, setCompanies] = useState<OverviewCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch("/api/jobs/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setOpenJobsCount(data.openJobsCount ?? 0);
        setCompaniesCount(data.companiesCount ?? 0);
        setFeaturedJobs(data.featuredJobs ?? []);
        setCompanies(data.companies ?? []);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (searchQ.trim()) qs.set("q", searchQ.trim());
    if (searchLocation.trim()) qs.set("location", searchLocation.trim());
    const qStr = qs.toString();
    navigate(qStr ? `/jobs?${qStr}` : "/jobs");
  };

  return (
    <div className="bg-slate-50">
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.28),transparent_55%)] pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 relative">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-200 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Trusted Recruitment &amp; Career Platform
            </div>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
              Where Exceptional Talent Meets{" "}
              <span className="text-blue-400">Ambitious Teams</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Discover curated career opportunities across Nigeria, submit PDF resumes
              securely, and track your hiring pipeline in real time—or hire top
              candidates with a streamlined employer workspace.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-8 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl shadow-slate-950/40 sm:flex sm:items-center sm:gap-2"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2 border-b sm:border-b-0 sm:border-r border-slate-200">
                <Search className="h-5 w-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Job title, skill, or company..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <MapPin className="h-5 w-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  placeholder="Lagos, Abuja, or Remote..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="mt-2 sm:mt-0 w-full sm:w-auto rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer shrink-0"
              >
                Search Jobs
              </button>
            </form>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8 max-w-xl mx-auto">
              <div>
                <p className="font-heading text-2xl sm:text-3xl font-bold text-white">
                  {openJobsCount}
                </p>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">Open Roles</p>
              </div>
              <div>
                <p className="font-heading text-2xl sm:text-3xl font-bold text-white">
                  {companiesCount}
                </p>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Verified Employers
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl sm:text-3xl font-bold text-white">
                  100%
                </p>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Live Status Tracking
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-slate-500">
              Explore by Category
            </h2>
            <Link
              to="/jobs"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              All categories &rarr;
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {JOB_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/jobs?category=${encodeURIComponent(category)}`}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Latest Opportunities
            </span>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Job Openings
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Hand-picked vacancies from verified employers actively reviewing applications.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition-colors self-start sm:self-auto"
          >
            Browse All Vacancies
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Featured Employers
            </span>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              Companies Hiring on Jobs&amp;Talentz
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {companies.map((company) => (
              <Link
                key={company.id}
                to={`/companies/${company.id}`}
                className="group rounded-2xl border border-slate-200 bg-slate-50/50 p-6 hover:bg-white hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <CompanyLogoBadge companyName={company.companyName} />
                  <div>
                    <h3 className="font-heading text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {company.companyName}
                    </h3>
                    <p className="text-xs text-slate-500">{company.industry}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-600 border-t border-slate-200/70 pt-4">
                  <span className="truncate mr-2">{company.location}</span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700 shrink-0">
                    {company.openCount} open{" "}
                    {company.openCount === 1 ? "position" : "positions"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xs">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-5">
              <FileCheck2 className="h-6 w-6" />
            </div>
            <h3 className="font-heading text-2xl font-bold text-slate-900">
              For Job Seekers
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Build your career profile once, store your PDF CV securely, and apply to
              high-impact roles without losing track of where you stand.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                Smart search across titles, skills, locations, and job types
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                Encrypted PDF CV uploads with private employer-only access
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                Real-time application status updates from Pending to Accepted
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register/job-seeker"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Create Candidate Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/jobs"
                className="inline-flex items-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Browse Jobs
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 sm:p-10 text-white shadow-lg">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-400 mb-5">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="font-heading text-2xl font-bold text-white">
              For Employers &amp; Hiring Teams
            </h3>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Showcase your company profile, publish detailed job listings in minutes,
              and evaluate applicants with structured shortlisting workflows.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
                Dedicated company profile &amp; vacancy management dashboard
              </li>
              <li className="flex items-center gap-2.5">
                <TrendingUp className="h-4 w-4 text-blue-400 shrink-0" />
                Inspect applicant profiles, cover letters, and downloadable PDF CVs
              </li>
              <li className="flex items-center gap-2.5">
                <Briefcase className="h-4 w-4 text-blue-400 shrink-0" />
                One-click status updates (Under Review, Shortlisted, Accepted, Rejected)
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register/employer"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                Register as Employer
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                Employer Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
