import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Loader2,
  PlusCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ApplicationStatusBadge, JobStatusBadge } from "@/components/StatusBadge";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ManageJobItem } from "@/components/ManageJobsClient";
import type { EmployerApplicationItem } from "@/components/EmployerApplicationsClient";

export function EmployerDashboardPage() {
  const { employerProfile } = useAuth();
  const [myJobs, setMyJobs] = useState<ManageJobItem[]>([]);
  const [recentApplications, setRecentApplications] = useState<
    EmployerApplicationItem[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/jobs?mine=true", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { jobs: [] }
      ),
      apiFetch("/api/applications", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { applications: [] }
      ),
    ])
      .then(([jobsData, appsData]) => {
        if (!active) return;
        setMyJobs(jobsData.jobs ?? []);
        setRecentApplications(appsData.applications ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!employerProfile) return null;

  const openJobsCount = myJobs.filter((j) => j.status === "Open").length;
  const totalApplicants = recentApplications.length;
  const shortlistedCount = recentApplications.filter(
    (a) => a.status === "Shortlisted"
  ).length;
  const acceptedCount = recentApplications.filter((a) => a.status === "Accepted").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <CompanyLogoBadge companyName={employerProfile.companyName} size="lg" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Employer Command Center
            </span>
            <h1 className="mt-0.5 font-heading text-3xl font-bold text-slate-900">
              {employerProfile.companyName}
            </h1>
            <p className="text-sm text-slate-600">
              {employerProfile.industry} &bull; {employerProfile.location}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/profile/employer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Building2 className="h-4 w-4" />
            Company Profile
          </Link>
          <Link
            to="/employer/applications"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Users className="h-4 w-4" />
            Review Applicants
          </Link>
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Post a Job
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Open Vacancies
            </span>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {openJobsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Out of {myJobs.length} total listings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Applicants
            </span>
            <Users className="h-4 w-4 text-slate-700" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {totalApplicants}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across all your vacancies</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Shortlisted
            </span>
            <Sparkles className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {shortlistedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Top-tier candidates</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Accepted Hires
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {acceptedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Offers accepted</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-heading text-lg font-bold text-slate-900">
                Recent Applications Received
              </h2>
              <p className="text-xs text-slate-500">
                Inspect candidate CVs and update hiring statuses
              </p>
            </div>
            <Link
              to="/employer/applications"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="py-10 flex justify-center text-sm text-slate-500 gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Loading applications...
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-800">
                No applications received yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Publish open vacancies so candidates can discover your company and apply.
              </p>
              <Link
                to="/employer/jobs/new"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Post a Job
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentApplications.slice(0, 6).map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {app.applicantName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      Applied for <strong className="text-slate-700">{app.jobTitle}</strong>{" "}
                      &bull; {formatDate(app.appliedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <ApplicationStatusBadge status={app.status} />
                    <Link
                      to={`/employer/applications?jobId=${app.jobId}`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Review &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Your Job Listings
            </h2>
            <Link
              to="/employer/jobs"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Manage all
            </Link>
          </div>

          {myJobs.length === 0 ? (
            <p className="text-xs text-slate-500">No job listings published yet.</p>
          ) : (
            <div className="space-y-3">
              {myJobs.slice(0, 5).map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/employer/jobs/${job.id}/edit`}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                    >
                      {job.title}
                    </Link>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {job.location} &bull; {job.employmentType}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {job.applicantCount}{" "}
                      {job.applicantCount === 1 ? "applicant" : "applicants"}
                    </span>
                    <Link
                      to={`/employer/applications?jobId=${job.id}`}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      View Applicants
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
