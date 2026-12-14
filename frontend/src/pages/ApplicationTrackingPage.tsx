import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import {
  JobSeekerApplicationsClient,
  type SeekerApplicationItem,
} from "@/components/JobSeekerApplicationsClient";
import { apiFetch } from "@/lib/api";

export function ApplicationTrackingPage() {
  const [applications, setApplications] = useState<SeekerApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch("/api/applications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { applications: [] }))
      .then((data) => {
        if (active) setApplications(data.applications ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/dashboard/job-seeker"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="font-heading text-3xl font-bold text-slate-900">
            Application Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor every submitted application and view live status updates from
            employers.
          </p>
        </div>

        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors self-start"
        >
          <Search className="h-4 w-4" />
          Find More Jobs
        </Link>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Loading application history...
        </div>
      ) : (
        <JobSeekerApplicationsClient applications={applications} />
      )}
    </div>
  );
}
