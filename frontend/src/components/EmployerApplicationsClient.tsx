import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { useToast } from "./ToastProvider";
import { ApplicationStatusBadge } from "./StatusBadge";
import { apiFetch, openProtectedDocument } from "@/lib/api";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/constants";
import { formatDate, formatFileSize, parseSkillTags } from "@/lib/utils";

export interface EmployerApplicationItem {
  id: string;
  jobId: string;
  applicantId: string;
  status: string;
  coverLetter: string;
  portfolioUrl: string;
  expectedSalary: string;
  yearsOfExperience: string;
  availability: string;
  employerNotes: string;
  appliedAt: string | Date;
  updatedAt: string | Date;
  jobTitle: string;
  jobLocation: string;
  employmentType: string;
  cvDocumentId: string;
  cvFileName: string;
  cvFileSize: number;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantLocation: string;
  applicantHeadline: string;
  applicantBio: string;
  applicantSkills: string;
  applicantExperience: string;
  applicantEducation: string;
}

export interface EmployerJobFilterOption {
  id: string;
  title: string;
}

export function EmployerApplicationsClient({
  initialApplications,
  jobs,
  initialJobFilter,
}: {
  initialApplications: EmployerApplicationItem[];
  jobs: EmployerJobFilterOption[];
  initialJobFilter: string;
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState<EmployerApplicationItem[]>(initialApplications);
  const [jobFilter, setJobFilter] = useState(initialJobFilter || "All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialApplications[0]?.id ?? null
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    setItems(initialApplications);
    if (initialApplications.length > 0 && !selectedId) {
      setSelectedId(initialApplications[0].id);
    }
  }, [initialApplications, selectedId]);

  useEffect(() => {
    setJobFilter(initialJobFilter || "All");
  }, [initialJobFilter]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (jobFilter !== "All" && item.jobId !== jobFilter) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, jobFilter, statusFilter]);

  const selectedApp =
    filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;

  const handleOpenDocument = async (
    docId: string,
    download: boolean,
    fileName: string
  ) => {
    try {
      await openProtectedDocument(docId, { download, fileName });
    } catch (err) {
      showToast({
        type: "error",
        title: "Cannot open CV",
        description: err instanceof Error ? err.message : "Failed to load PDF CV.",
      });
    }
  };

  const updateApplication = async (
    applicationId: string,
    newStatus: ApplicationStatus,
    notes?: string
  ) => {
    setUpdatingId(applicationId);
    try {
      const payload: { status: ApplicationStatus; employerNotes?: string } = {
        status: newStatus,
      };
      if (typeof notes === "string") {
        payload.employerNotes = notes;
      }

      const res = await apiFetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          type: "error",
          title: "Update failed",
          description: data.error || "Unable to update application status.",
        });
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === applicationId
            ? {
                ...item,
                status: data.application.status,
                employerNotes: data.application.employerNotes,
                updatedAt: data.application.updatedAt,
              }
            : item
        )
      );

      showToast({
        type: "success",
        title: `Status updated to ${newStatus}`,
        description: "The candidate will see this update on their dashboard.",
      });
    } catch {
      showToast({
        type: "error",
        title: "Network error",
        description: "Unable to save decision.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label
              htmlFor="job-filter"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Filter by Vacancy
            </label>
            <select
              id="job-filter"
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All Vacancies ({items.length})</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="status-filter"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Filter by Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs font-medium text-slate-500">
          Showing <strong className="text-slate-900">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "applicant" : "applicants"}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-4 font-heading text-lg font-bold text-slate-900">
            No matching applications
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {items.length === 0
              ? "Once candidates apply to your job listings, their profiles and CVs will appear here."
              : "Try clearing the vacancy or status filter above."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((app) => {
              const isSelected = selectedApp?.id === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedId(app.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/40 shadow-sm ring-1 ring-blue-600/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-heading text-base font-bold text-slate-900 truncate">
                        {app.applicantName}
                      </p>
                      <p className="text-xs font-medium text-blue-700 truncate mt-0.5">
                        {app.jobTitle}
                      </p>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  {app.applicantHeadline && (
                    <p className="mt-2 text-xs text-slate-600 line-clamp-1">
                      {app.applicantHeadline}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Applied {formatDate(app.appliedAt)}</span>
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {app.cvFileName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedApp && (
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6 self-start lg:sticky lg:top-24">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-heading text-2xl font-bold text-slate-900">
                      {selectedApp.applicantName}
                    </h2>
                    <ApplicationStatusBadge status={selectedApp.status} />
                  </div>
                  {selectedApp.applicantHeadline && (
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {selectedApp.applicantHeadline}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    Applying for{" "}
                    <Link
                      to={`/jobs/${selectedApp.jobId}`}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      {selectedApp.jobTitle}
                    </Link>{" "}
                    &bull; Submitted {formatDate(selectedApp.appliedAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenDocument(
                        selectedApp.cvDocumentId,
                        false,
                        selectedApp.cvFileName
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5 text-blue-600" />
                    Preview CV
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenDocument(
                        selectedApp.cvDocumentId,
                        true,
                        selectedApp.cvFileName
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF ({formatFileSize(selectedApp.cvFileSize)})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${selectedApp.applicantEmail}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {selectedApp.applicantEmail}
                  </a>
                </div>
                {selectedApp.applicantPhone && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{selectedApp.applicantPhone}</span>
                  </div>
                )}
                {selectedApp.applicantLocation && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{selectedApp.applicantLocation}</span>
                  </div>
                )}
                {selectedApp.portfolioUrl && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                    <a
                      href={selectedApp.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 hover:underline truncate"
                    >
                      Portfolio / LinkedIn
                    </a>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs border border-slate-100">
                <div>
                  <p className="font-semibold text-slate-400 uppercase tracking-wider">
                    Experience
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {selectedApp.yearsOfExperience || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400 uppercase tracking-wider">
                    Expected Pay
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {selectedApp.expectedSalary || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400 uppercase tracking-wider">
                    Availability
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {selectedApp.availability || "Immediate"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Cover Letter
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  {selectedApp.coverLetter}
                </p>
              </div>

              {(selectedApp.applicantSkills ||
                selectedApp.applicantExperience ||
                selectedApp.applicantEducation) && (
                <div className="space-y-4 border-t border-slate-100 pt-4">
                  {selectedApp.applicantSkills && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Candidate Skills
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {parseSkillTags(selectedApp.applicantSkills).map((s) => (
                          <span
                            key={s}
                            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedApp.applicantExperience && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Experience Summary
                      </h3>
                      <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                        {selectedApp.applicantExperience}
                      </p>
                    </div>
                  )}

                  {selectedApp.applicantEducation && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Education
                      </h3>
                      <p className="text-xs text-slate-600 whitespace-pre-line">
                        {selectedApp.applicantEducation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t border-slate-200 pt-5 space-y-4">
                <div>
                  <label
                    htmlFor={`notes-${selectedApp.id}`}
                    className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                  >
                    Internal Review Notes
                  </label>
                  <textarea
                    id={`notes-${selectedApp.id}`}
                    rows={2}
                    value={
                      notesDraft[selectedApp.id] ?? selectedApp.employerNotes ?? ""
                    }
                    onChange={(e) =>
                      setNotesDraft((prev) => ({
                        ...prev,
                        [selectedApp.id]: e.target.value,
                      }))
                    }
                    placeholder="Add interview feedback or internal hiring notes..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    Update Application Status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() =>
                        updateApplication(
                          selectedApp.id,
                          "Under Review",
                          notesDraft[selectedApp.id] ?? selectedApp.employerNotes
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Mark Under Review
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() =>
                        updateApplication(
                          selectedApp.id,
                          "Shortlisted",
                          notesDraft[selectedApp.id] ?? selectedApp.employerNotes
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Shortlist
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() =>
                        updateApplication(
                          selectedApp.id,
                          "Accepted",
                          notesDraft[selectedApp.id] ?? selectedApp.employerNotes
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() =>
                        updateApplication(
                          selectedApp.id,
                          "Rejected",
                          notesDraft[selectedApp.id] ?? selectedApp.employerNotes
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() =>
                        updateApplication(
                          selectedApp.id,
                          selectedApp.status as ApplicationStatus,
                          notesDraft[selectedApp.id] ?? selectedApp.employerNotes
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                      {updatingId === selectedApp.id && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Save Notes Only
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
