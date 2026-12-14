import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Calendar,
  Edit3,
  ExternalLink,
  Loader2,
  MapPin,
  PlusCircle,
  Trash2,
  Users,
} from "lucide-react";
import { useToast } from "./ToastProvider";
import { EmploymentTypeBadge, JobStatusBadge } from "./StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export interface ManageJobItem {
  id: string;
  title: string;
  category: string;
  location: string;
  employmentType: string;
  salaryRange: string;
  status: string;
  datePosted: string | Date;
  applicationDeadline: string | Date;
  applicantCount: number;
}

export function ManageJobsClient({ initialJobs }: { initialJobs: ManageJobItem[] }) {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<ManageJobItem[]>(initialJobs);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setJobs(initialJobs);
  }, [initialJobs]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await apiFetch(`/api/jobs/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          type: "error",
          title: "Delete failed",
          description: data.error || "Could not delete job listing.",
        });
        return;
      }

      setJobs((prev) => prev.filter((j) => j.id !== id));
      setConfirmDeleteId(null);
      showToast({
        type: "success",
        title: "Job listing deleted",
        description: "The vacancy and its records have been removed.",
      });
    } catch {
      showToast({
        type: "error",
        title: "Network error",
        description: "Unable to delete job listing.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  if (jobs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <Briefcase className="mx-auto h-10 w-10 text-slate-300" />
        <h2 className="mt-4 font-heading text-lg font-bold text-slate-900">
          No job listings posted yet
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Publish your first job vacancy to start receiving applications from candidates.
        </p>
        <Link
          to="/employer/jobs/new"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4" />
          Post Your First Job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <div
          key={job.id}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-slate-300"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/jobs/${job.id}`}
                  className="font-heading text-lg font-bold text-slate-900 hover:text-blue-600"
                >
                  {job.title}
                </Link>
                <JobStatusBadge status={job.status} />
                <EmploymentTypeBadge type={job.employmentType} />
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                <span>{job.category}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {job.location}
                </span>
                <span>{job.salaryRange}</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Deadline: {formatDate(job.applicationDeadline)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={`/employer/applications?jobId=${job.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
              >
                <Users className="h-3.5 w-3.5" />
                {job.applicantCount}{" "}
                {job.applicantCount === 1 ? "Applicant" : "Applicants"}
              </Link>

              <Link
                to={`/jobs/${job.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View
              </Link>

              <Link
                to={`/employer/jobs/${job.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Link>

              {confirmDeleteId === job.id ? (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5">
                  <button
                    type="button"
                    disabled={deletingId === job.id}
                    onClick={() => handleDelete(job.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:underline cursor-pointer"
                  >
                    {deletingId === job.id && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    Confirm Delete
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(job.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
