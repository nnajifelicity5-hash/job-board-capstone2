import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { JobFormClient } from "@/components/JobFormClient";

export function PostJobPage() {
  const { employerProfile } = useAuth();
  if (!employerProfile) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Jobs
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Post a New Job Vacancy
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish an open role under <strong>{employerProfile.companyName}</strong> to
          start receiving candidate applications.
        </p>
      </div>

      <JobFormClient mode="create" companyName={employerProfile.companyName} />
    </div>
  );
}
