import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate, isDeadlinePassed, parseSkillTags } from "@/lib/utils";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";
import { EmploymentTypeBadge, JobStatusBadge } from "@/components/StatusBadge";
import {
  JobApplyPanel,
  type ExistingApplicationInfo,
} from "@/components/JobApplyPanel";
import { NotFoundPage } from "./NotFoundPage";

interface JobDetailsData {
  id: string;
  employerId: string;
  title: string;
  companyName: string;
  category: string;
  description: string;
  location: string;
  employmentType: string;
  salaryRange: string;
  qualifications: string;
  skillsRequired: string;
  applicationDeadline: string;
  status: string;
  datePosted: string;
  applicantCount: number;
  company: {
    id: string;
    companyName: string;
    industry: string;
    companySize: string;
    website: string;
    location: string;
    description: string;
  };
}

export function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobDetailsData | null>(null);
  const [existingApp, setExistingApp] = useState<ExistingApplicationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const loadJob = useCallback(async () => {
    if (!id) return;
    try {
      const res = await apiFetch(`/api/jobs/${id}`, { cache: "no-store" });
      if (res.status === 404 || res.status === 400) {
        setNotFound(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setJob(data.job);
        setExistingApp(data.existingApplication ?? null);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 flex items-center justify-center text-sm text-slate-500 gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        Loading job details...
      </div>
    );
  }

  if (notFound || !job) {
    return <NotFoundPage />;
  }

  const skills = parseSkillTags(job.skillsRequired);
  const deadlineExpired = isDeadlinePassed(job.applicationDeadline);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse Jobs
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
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
                    to={`/companies/${job.employerId}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <Building2 className="h-4 w-4" />
                    {job.companyName}
                  </Link>
                </div>
              </div>
            </div>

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

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-heading text-lg font-bold text-slate-900">
                About {job.companyName}
              </h2>
              <Link
                to={`/companies/${job.employerId}`}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View Company Profile &rarr;
              </Link>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {job.company.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-slate-600 border-t border-slate-100 pt-4">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {job.company.industry}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {job.company.companySize}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {job.company.location}
              </span>
              {job.company.website && (
                <a
                  href={job.company.website}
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

        <div className="space-y-6">
          <div className="lg:sticky lg:top-24 space-y-6">
            <JobApplyPanel
              jobId={job.id}
              jobTitle={job.title}
              companyName={job.companyName}
              employerId={job.employerId}
              jobStatus={job.status}
              deadlinePassed={deadlineExpired}
              initialExistingApplication={existingApp}
              onApplicationSuccess={loadJob}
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
