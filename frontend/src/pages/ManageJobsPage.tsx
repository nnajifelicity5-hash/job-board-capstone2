import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, PlusCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ManageJobsClient, type ManageJobItem } from "@/components/ManageJobsClient";
import { apiFetch } from "@/lib/api";

export function ManageJobsPage() {
  const { employerProfile } = useAuth();
  const [jobs, setJobs] = useState<ManageJobItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch("/api/jobs?mine=true", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { jobs: [] }))
      .then((data) => {
        if (active) setJobs(data.jobs ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!employerProfile) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/dashboard/employer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Employer Dashboard
          </Link>
          <h1 className="font-heading text-3xl font-bold text-slate-900">
            Manage Job Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Edit, close, or remove vacancies published by{" "}
            <strong>{employerProfile.companyName}</strong>.
          </p>
        </div>

        <Link
          to="/employer/jobs/new"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors self-start"
        >
          <PlusCircle className="h-4 w-4" />
          Post a New Job
        </Link>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Loading your job listings...
        </div>
      ) : (
        <ManageJobsClient initialJobs={jobs} />
      )}
    </div>
  );
}
