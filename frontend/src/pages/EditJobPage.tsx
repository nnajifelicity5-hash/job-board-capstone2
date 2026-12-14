import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { JobFormClient, type JobFormInitialData } from "@/components/JobFormClient";
import { apiFetch } from "@/lib/api";
import { NotFoundPage } from "./NotFoundPage";

export function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const { employerProfile } = useAuth();
  const [initialData, setInitialData] = useState<JobFormInitialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id || !employerProfile) return;
    let active = true;
    apiFetch(`/api/jobs/${id}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!active) return;
        if (!data.job || data.job.employerId !== employerProfile.id) {
          setNotFound(true);
          return;
        }
        setInitialData({
          id: data.job.id,
          title: data.job.title,
          category: data.job.category,
          location: data.job.location,
          employmentType: data.job.employmentType,
          salaryRange: data.job.salaryRange,
          description: data.job.description,
          qualifications: data.job.qualifications,
          skillsRequired: data.job.skillsRequired,
          applicationDeadline: new Date(data.job.applicationDeadline)
            .toISOString()
            .slice(0, 10),
          status: data.job.status,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, employerProfile]);

  if (!employerProfile) return null;

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        Loading job listing...
      </div>
    );
  }

  if (notFound || !initialData) {
    return <NotFoundPage />;
  }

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
          Edit Job Listing
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update vacancy details, application deadline, or open/closed status.
        </p>
      </div>

      <JobFormClient
        mode="edit"
        companyName={employerProfile.companyName}
        initialData={initialData}
      />
    </div>
  );
}
