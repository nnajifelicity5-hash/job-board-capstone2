import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  PlusCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import {
  applications,
  employerProfiles,
  jobListings,
  users,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { ApplicationStatusBadge, JobStatusBadge } from "@/components/StatusBadge";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";

export const dynamic = "force-dynamic";

export default async function EmployerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/employer");
  if (user.role !== "employer") redirect("/dashboard/job-seeker");

  const db = await ensureDb();
  const [company] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!company) {
    redirect("/profile/employer");
  }

  const myJobs = await db
    .select({
      id: jobListings.id,
      title: jobListings.title,
      location: jobListings.location,
      employmentType: jobListings.employmentType,
      status: jobListings.status,
      datePosted: jobListings.datePosted,
      applicationDeadline: jobListings.applicationDeadline,
      applicantCount: sql<number>`count(${applications.id})::int`,
    })
    .from(jobListings)
    .leftJoin(applications, eq(jobListings.id, applications.jobId))
    .where(eq(jobListings.employerId, company.id))
    .groupBy(jobListings.id)
    .orderBy(desc(jobListings.datePosted));

  const recentApplications = await db
    .select({
      id: applications.id,
      jobId: applications.jobId,
      status: applications.status,
      appliedAt: applications.appliedAt,
      jobTitle: jobListings.title,
      applicantName: users.fullName,
      applicantEmail: users.email,
      applicantHeadline: users.headline,
    })
    .from(applications)
    .innerJoin(jobListings, eq(applications.jobId, jobListings.id))
    .innerJoin(users, eq(applications.applicantId, users.id))
    .where(eq(jobListings.employerId, company.id))
    .orderBy(desc(applications.appliedAt));

  const openJobsCount = myJobs.filter((j) => j.status === "Open").length;
  const totalApplicants = recentApplications.length;
  const shortlistedCount = recentApplications.filter(
    (a) => a.status === "Shortlisted"
  ).length;
  const acceptedCount = recentApplications.filter((a) => a.status === "Accepted").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <CompanyLogoBadge companyName={company.companyName} size="lg" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Employer Command Center
            </span>
            <h1 className="mt-0.5 font-heading text-3xl font-bold text-slate-900">
              {company.companyName}
            </h1>
            <p className="text-sm text-slate-600">
              {company.industry} &bull; {company.location}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/profile/employer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Building2 className="h-4 w-4" />
            Company Profile
          </Link>
          <Link
            href="/employer/applications"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Users className="h-4 w-4" />
            Review Applicants
          </Link>
          <Link
            href="/employer/jobs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Post a Job
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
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

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Recent Applicants */}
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
              href="/employer/applications"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-800">
                No applications received yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Publish open vacancies so candidates can discover your company and apply.
              </p>
              <Link
                href="/employer/jobs/new"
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
                      href={`/employer/applications?jobId=${app.jobId}`}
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

        {/* Active Vacancies Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Your Job Listings
            </h2>
            <Link
              href="/employer/jobs"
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
                      href={`/employer/jobs/${job.id}/edit`}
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
                      href={`/employer/applications?jobId=${job.id}`}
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
