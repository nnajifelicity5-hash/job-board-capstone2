import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import {
  ArrowLeft,
  Banknote,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Users,
} from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { applications, employerProfiles, jobListings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isValidUuid } from "@/lib/api-helpers";
import { formatDate, isDeadlinePassed, parseSkillTags } from "@/lib/utils";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";
import { EmploymentTypeBadge, JobStatusBadge } from "@/components/StatusBadge";
import { JobApplyPanel } from "@/components/JobApplyPanel";

export const dynamic = "force-dynamic";

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const db = await ensureDb();
  const [job] = await db
    .select({
      id: jobListings.id,
      employerId: jobListings.employerId,
      title: jobListings.title,
      companyName: jobListings.companyName,
      category: jobListings.category,
      description: jobListings.description,
      location: jobListings.location,
      employmentType: jobListings.employmentType,
      salaryRange: jobListings.salaryRange,
      qualifications: jobListings.qualifications,
      skillsRequired: jobListings.skillsRequired,
      applicationDeadline: jobListings.applicationDeadline,
      status: jobListings.status,
      datePosted: jobListings.datePosted,
      companyIndustry: employerProfiles.industry,
      companySize: employerProfiles.companySize,
      companyWebsite: employerProfiles.website,
      companyLocation: employerProfiles.location,
      companyDescription: employerProfiles.description,
      applicantCount: sql<number>`count(${applications.id})::int`,
    })
    .from(jobListings)
    .innerJoin(employerProfiles, eq(jobListings.employerId, employerProfiles.id))
    .leftJoin(applications, eq(jobListings.id, applications.jobId))
    .where(eq(jobListings.id, id))
    .groupBy(jobListings.id, employerProfiles.id)
    .limit(1);

  if (!job) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  let existingApplication: { id: string; status: string; appliedAt: Date } | null = null;
  if (currentUser && currentUser.role === "job_seeker") {
    const [app] = await db
      .select({
        id: applications.id,
        status: applications.status,
        appliedAt: applications.appliedAt,
      })
      .from(applications)
      .where(
        and(eq(applications.jobId, job.id), eq(applications.applicantId, currentUser.id))
      )
      .limit(1);
    existingApplication = app ?? null;
  }

  const skills = parseSkillTags(job.skillsRequired);
  const deadlineExpired = isDeadlinePassed(job.applicationDeadline);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse Jobs
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <CompanyLogoBadge companyName={job.companyName} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <EmploymentTypeBadge type={job.employmentType} />
                    <JobStatusBadge status={job.status} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {job.category}
                    </span>
                  </div>
                  <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                    {job.title}
                  </h1>
                  <Link
                    href={`/companies/${job.employerId}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <Building2 className="h-4 w-4" />
                    {job.companyName}
                  </Link>
                </div>
              </div>
            </div>

            {/* Key Metadata */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 border-y border-slate-100 py-5 text-sm">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Location
                  </p>
                  <p className="font-medium text-slate-800">{job.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Banknote className="h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Compensation
                  </p>
                  <p className="font-medium text-slate-800">{job.salaryRange}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Date Posted
                  </p>
                  <p className="font-medium text-slate-800">{formatDate(job.datePosted)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Deadline
                  </p>
                  <p
                    className={`font-medium ${
                      deadlineExpired ? "text-rose-600" : "text-slate-800"
                    }`}
                  >
                    {formatDate(job.applicationDeadline)}
                  </p>
                </div>
              </div>
            </div>

            {/* Job Description */}
            <div className="mt-6 space-y-6">
              <div>
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  Role Overview
                </h2>
                <div className="mt-2.5 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                  {job.description}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  Required Qualifications
                </h2>
                <div className="mt-2.5 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                  {job.qualifications}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  Required Skills
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* About the Company Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-heading text-lg font-bold text-slate-900">
                About {job.companyName}
              </h2>
              <Link
                href={`/companies/${job.employerId}`}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View Company Profile &rarr;
              </Link>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {job.companyDescription}
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-slate-600 border-t border-slate-100 pt-4">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {job.companyIndustry}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {job.companySize}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {job.companyLocation}
              </span>
              {job.companyWebsite && (
                <a
                  href={job.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                >
                  Company Website
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Sticky Application Column */}
        <div className="space-y-6">
          <div className="lg:sticky lg:top-24 space-y-6">
            <JobApplyPanel
              jobId={job.id}
              jobTitle={job.title}
              companyName={job.companyName}
              employerId={job.employerId}
              jobStatus={job.status}
              deadlinePassed={deadlineExpired}
              initialExistingApplication={existingApplication}
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 shadow-xs">
              <p className="font-semibold text-slate-800">Vacancy Activity</p>
              <p className="mt-1">
                {job.applicantCount}{" "}
                {job.applicantCount === 1 ? "candidate has" : "candidates have"} applied so
                far.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
