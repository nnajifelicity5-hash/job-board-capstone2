import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CompanyLogoBadge } from "@/components/CompanyLogoBadge";
import { JobCard, type JobCardData } from "@/components/JobCard";
import { NotFoundPage } from "./NotFoundPage";

interface CompanyDetails {
  id: string;
  companyName: string;
  industry: string;
  companySize: string;
  website: string;
  location: string;
  foundedYear: number | null;
  description: string;
}

export function CompanyPublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<CompanyDetails | null>(null);
  const [jobs, setJobs] = useState<JobCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    apiFetch(`/api/companies/${id}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 404 || res.status === 400) {
          if (active) setNotFound(true);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (active) {
            setCompany(data.company);
            setJobs(data.jobs ?? []);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 flex items-center justify-center text-sm text-slate-500 gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        Loading company profile...
      </div>
    );
  }

  if (notFound || !company) {
    return <NotFoundPage />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Jobs
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <CompanyLogoBadge companyName={company.companyName} size="lg" />
            <div>
              <h1 className="font-heading text-3xl font-bold text-slate-900">
                {company.companyName}
              </h1>
              <p className="mt-1 text-sm font-medium text-blue-600">{company.industry}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {company.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {company.companySize}
                </span>
                {company.foundedYear && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Founded {company.foundedYear}
                  </span>
                )}
              </div>
            </div>
          </div>

          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors self-start"
            >
              Visit Website
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <h2 className="font-heading text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            Company Overview
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {company.description}
          </p>
        </div>
      </div>

      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900 mb-5">
          Open Vacancies at {company.companyName} ({jobs.length})
        </h2>

        {jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            This employer currently has no open vacancies.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
