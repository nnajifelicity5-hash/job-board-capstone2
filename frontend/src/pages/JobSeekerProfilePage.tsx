import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { JobSeekerProfileClient } from "@/components/JobSeekerProfileClient";

export function JobSeekerProfilePage() {
  const { user, documents } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/dashboard/job-seeker"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Job Seeker Profile &amp; CV
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your professional details and PDF resume up to date.
        </p>
      </div>

      <JobSeekerProfileClient initialUser={user} initialDocuments={documents} />
    </div>
  );
}
