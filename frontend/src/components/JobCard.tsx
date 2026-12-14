import { Link } from "react-router-dom";
import { ArrowRight, Banknote, Calendar, Clock, MapPin } from "lucide-react";
import { CompanyLogoBadge } from "./CompanyLogoBadge";
import { EmploymentTypeBadge } from "./StatusBadge";
import { formatDate, formatRelativeDate, parseSkillTags } from "@/lib/utils";

export interface JobCardData {
  id: string;
  employerId: string;
  title: string;
  companyName: string;
  category: string;
  location: string;
  employmentType: string;
  salaryRange: string;
  skillsRequired: string;
  applicationDeadline: string | Date;
  datePosted: string | Date;
  status: string;
  applicantCount?: number;
}

export function JobCard({ job }: { job: JobCardData }) {
  const skills = parseSkillTags(job.skillsRequired).slice(0, 4);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md transition-all duration-200">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyLogoBadge companyName={job.companyName} />
            <div className="min-w-0">
              <Link
                to={`/jobs/${job.id}`}
                className="font-heading text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1"
              >
                {job.title}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                <Link
                  to={`/companies/${job.employerId}`}
                  className="font-medium text-slate-700 hover:text-blue-600 transition-colors"
                >
                  {job.companyName}
                </Link>
                <span className="text-slate-300">&bull;</span>
                <span className="text-slate-500">{job.category}</span>
              </div>
            </div>
          </div>
          <EmploymentTypeBadge type={job.employmentType} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Banknote className="h-3.5 w-3.5 text-slate-400" />
            {job.salaryRange}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            Posted {formatRelativeDate(job.datePosted)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            Closes {formatDate(job.applicationDeadline)}
          </span>
        </div>

        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-500">
          {typeof job.applicantCount === "number"
            ? `${job.applicantCount} ${job.applicantCount === 1 ? "applicant" : "applicants"}`
            : "Accepting applications"}
        </span>
        <Link
          to={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
        >
          View Details
          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
