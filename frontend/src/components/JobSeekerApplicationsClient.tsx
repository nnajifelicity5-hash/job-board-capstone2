import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  Search,
  XCircle,
} from "lucide-react";
import { useToast } from "./ToastProvider";
import { ApplicationStatusBadge, EmploymentTypeBadge } from "./StatusBadge";
import { CompanyLogoBadge } from "./CompanyLogoBadge";
import { openProtectedDocument } from "@/lib/api";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";

export interface SeekerApplicationItem {
  id: string;
  jobId: string;
  status: string;
  coverLetter: string;
  portfolioUrl: string;
  expectedSalary: string;
  yearsOfExperience: string;
  availability: string;
  appliedAt: string | Date;
  updatedAt: string | Date;
  cvDocumentId: string;
  cvFileName: string;
  cvFileSize: number;
  jobTitle: string;
  companyName: string;
  jobLocation: string;
  employmentType: string;
  salaryRange: string;
  employerId: string;
}

const PROGRESS_STEPS = ["Pending", "Under Review", "Shortlisted", "Accepted"] as const;

export function JobSeekerApplicationsClient({
  applications,
}: {
  applications: SeekerApplicationItem[];
}) {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    applications[0]?.id ?? null
  );

  const filtered =
    statusFilter === "All"
      ? applications
      : applications.filter((a) => a.status === statusFilter);

  const handleDownloadCv = async (docId: string, fileName: string) => {
    try {
      await openProtectedDocument(docId, { download: true, fileName });
    } catch (err) {
      showToast({
        type: "error",
        title: "Cannot download CV",
        description: err instanceof Error ? err.message : "Failed to load PDF.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {["All", ...APPLICATION_STATUSES].map((status) => {
          const countForStatus =
            status === "All"
              ? applications.length
              : applications.filter((a) => a.status === status).length;
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {status}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {countForStatus}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Search className="mx-auto h-9 w-9 text-slate-300" />
          <h2 className="mt-3 font-heading text-lg font-bold text-slate-900">
            No applications in this status
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {applications.length === 0
              ? "Start exploring open roles and submit your first application."
              : "Try selecting a different status filter above."}
          </p>
          {applications.length === 0 && (
            <Link
              to="/jobs"
              className="mt-4 inline-flex items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse Open Jobs
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const isExpanded = expandedId === app.id;
            const isRejected = app.status === "Rejected";
            const currentStepIdx = PROGRESS_STEPS.indexOf(
              app.status as (typeof PROGRESS_STEPS)[number]
            );

            return (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <CompanyLogoBadge companyName={app.companyName} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/jobs/${app.jobId}`}
                          className="font-heading text-lg font-bold text-slate-900 hover:text-blue-600"
                        >
                          {app.jobTitle}
                        </Link>
                        <EmploymentTypeBadge type={app.employmentType} />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <Link
                          to={`/companies/${app.employerId}`}
                          className="font-semibold text-slate-700 hover:text-blue-600"
                        >
                          {app.companyName}
                        </Link>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {app.jobLocation}
                        </span>
                        <span>Applied {formatDate(app.appliedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ApplicationStatusBadge status={app.status} />
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : app.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {isExpanded ? "Hide Details" : "View Timeline & Details"}
                    </button>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-100">
                  {isRejected ? (
                    <div className="flex items-center gap-2.5 text-sm text-rose-700">
                      <XCircle className="h-5 w-5 shrink-0" />
                      <span>
                        Status updated to <strong>Rejected</strong> on{" "}
                        {formatDate(app.updatedAt)}. Keep applying—new roles are added
                        daily.
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = currentStepIdx >= idx;
                        const isCurrent = currentStepIdx === idx;
                        return (
                          <div key={step} className="flex items-center gap-2">
                            <div
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                completed
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-200 text-slate-500"
                              }`}
                            >
                              {completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                idx + 1
                              )}
                            </div>
                            <span
                              className={`text-xs font-semibold ${
                                isCurrent
                                  ? "text-blue-700"
                                  : completed
                                  ? "text-slate-800"
                                  : "text-slate-400"
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {isExpanded && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-3 text-sm">
                    <div className="md:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Submitted Cover Letter
                      </p>
                      <p className="text-slate-700 whitespace-pre-line text-sm leading-relaxed">
                        {app.coverLetter}
                      </p>
                    </div>
                    <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-xs">
                      <div>
                        <p className="font-semibold text-slate-500 uppercase tracking-wider">
                          Attached CV
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadCv(app.cvDocumentId, app.cvFileName)
                          }
                          className="mt-1 inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline cursor-pointer text-left"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {app.cvFileName} ({formatFileSize(app.cvFileSize)})
                          </span>
                          <Download className="h-3 w-3 shrink-0" />
                        </button>
                      </div>
                      {app.yearsOfExperience && (
                        <div>
                          <p className="font-semibold text-slate-500 uppercase tracking-wider">
                            Experience Declared
                          </p>
                          <p className="text-slate-800 mt-0.5">{app.yearsOfExperience}</p>
                        </div>
                      )}
                      {app.availability && (
                        <div>
                          <p className="font-semibold text-slate-500 uppercase tracking-wider">
                            Availability
                          </p>
                          <p className="text-slate-800 mt-0.5">{app.availability}</p>
                        </div>
                      )}
                      {app.portfolioUrl && (
                        <div>
                          <p className="font-semibold text-slate-500 uppercase tracking-wider">
                            Portfolio / LinkedIn
                          </p>
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-0.5 inline-flex items-center gap-1 text-blue-600 hover:underline break-all"
                          >
                            View Link
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
