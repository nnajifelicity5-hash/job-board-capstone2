import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ApplicationStatusBadge } from "@/components/StatusBadge";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { SeekerApplicationItem } from "@/components/JobSeekerApplicationsClient";
import type { JobCardData } from "@/components/JobCard";

export function JobSeekerDashboardPage() {
  const { user, documents } = useAuth();
  const [myApps, setMyApps] = useState<SeekerApplicationItem[]>([]);
  const [latestOpenJobs, setLatestOpenJobs] = useState<JobCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/applications", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { applications: [] }
      ),
      apiFetch("/api/jobs", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { jobs: [] }
      ),
    ])
      .then(([appsData, jobsData]) => {
        if (!active) return;
        setMyApps(appsData.applications ?? []);
        setLatestOpenJobs((jobsData.jobs ?? []).slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  const totalApps = myApps.length;
  const activeApps = myApps.filter(
    (a) => a.status === "Pending" || a.status === "Under Review"
  ).length;
  const shortlistedApps = myApps.filter((a) => a.status === "Shortlisted").length;
  const acceptedApps = myApps.filter((a) => a.status === "Accepted").length;

  const profileChecks = [
    Boolean(user.headline),
    Boolean(user.location),
    Boolean(user.skills),
    Boolean(user.experienceSummary),
    documents.length > 0,
  ];
  const completeness = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Candidate Workspace
          </span>
          <h1 className="mt-1 font-heading text-3xl font-bold text-slate-900">
            Welcome back, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user.headline || "Manage your profile, CVs, and track your job applications."}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/profile/job-seeker"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <User className="h-4 w-4" />
            Edit Profile &amp; CV
          </Link>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Search className="h-4 w-4" />
            Browse Jobs
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Applications
            </span>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {totalApps}
          </p>
          <p className="mt-1 text-xs text-slate-500">Submitted across all roles</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              In Review
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {activeApps}
          </p>
          <p className="mt-1 text-xs text-slate-500">Pending or Under Review</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Shortlisted
            </span>
            <Sparkles className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {shortlistedApps}
          </p>
          <p className="mt-1 text-xs text-slate-500">Selected for next stages</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Accepted Offers
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {acceptedApps}
          </p>
          <p className="mt-1 text-xs text-slate-500">Approved applications</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-heading text-lg font-bold text-slate-900">
                Recent Applications
              </h2>
              <p className="text-xs text-slate-500">
                Real-time status synced from employer reviews
              </p>
            </div>
            <Link
              to="/dashboard/job-seeker/applications"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View All &amp; Track
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="py-10 flex justify-center text-sm text-slate-500 gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Loading applications...
            </div>
          ) : myApps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-800">
                You haven&apos;t applied to any jobs yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Explore open positions and submit your PDF CV in seconds.
              </p>
              <Link
                to="/jobs"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Browse Open Jobs
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {myApps.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CompanyLogoBadge companyName={app.companyName} size="sm" />
                    <div className="min-w-0">
                      <Link
                        to={`/jobs/${app.jobId}`}
                        className="text-sm font-semibold text-slate-900 hover:text-blue-600 truncate block"
                      >
                        {app.jobTitle}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {app.companyName} &bull; {app.jobLocation} &bull; Applied{" "}
                        {formatDate(app.appliedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading text-base font-bold text-slate-900">
                Profile Readiness
              </h2>
              <span className="text-sm font-bold text-blue-600">{completeness}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              {documents.length > 0
                ? `Default CV ready: ${documents[0].originalFileName}`
                : "Upload a PDF CV to apply to vacancies with one click."}
            </p>
            <Link
              to="/profile/job-seeker"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Update Profile &amp; Manage CVs &rarr;
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-heading text-base font-bold text-slate-900 mb-4">
              Latest Opportunities
            </h2>
            <div className="space-y-3">
              {latestOpenJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 hover:border-blue-300 hover:bg-white transition-all"
                >
                  <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {job.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {job.companyName} &bull; {job.location}
                  </p>
                  <p className="text-xs font-medium text-blue-600 mt-1">
                    {job.salaryRange}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
