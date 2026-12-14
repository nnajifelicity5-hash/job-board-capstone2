import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  EmployerApplicationsClient,
  type EmployerApplicationItem,
  type EmployerJobFilterOption,
} from "@/components/EmployerApplicationsClient";
import { apiFetch } from "@/lib/api";

export function EmployerApplicationsPage() {
  const { employerProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const jobIdParam = searchParams.get("jobId") || "All";

  const [applications, setApplications] = useState<EmployerApplicationItem[]>([]);
  const [jobs, setJobs] = useState<EmployerJobFilterOption[]>([]);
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
        setJobs(
          (jobsData.jobs ?? []).map((j: { id: string; title: string }) => ({
            id: j.id,
            title: j.title,
          }))
        );
        setApplications(appsData.applications ?? []);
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/dashboard/employer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employer Dashboard
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Review Candidate Applications
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Evaluate applicant profiles, inspect uploaded PDF CVs, and update hiring
          statuses for <strong>{employerProfile.companyName}</strong>.
        </p>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Loading candidate applications...
        </div>
      ) : (
        <EmployerApplicationsClient
          initialApplications={applications}
          jobs={jobs}
          initialJobFilter={jobIdParam}
        />
      )}
    </div>
  );
}
