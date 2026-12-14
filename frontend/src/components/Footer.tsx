import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Briefcase className="h-4 w-4" />
              </div>
              <span className="font-heading text-base font-bold text-slate-900">
                Jobs&amp;Talentz
              </span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed">
              Modern recruitment and talent matching platform connecting ambitious
              professionals across Nigeria with forward-thinking employers.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              For Candidates
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/jobs" className="hover:text-blue-600 transition-colors">
                  Browse Open Jobs
                </Link>
              </li>
              <li>
                <Link
                  to="/register/job-seeker"
                  className="hover:text-blue-600 transition-colors"
                >
                  Create Candidate Account
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/job-seeker"
                  className="hover:text-blue-600 transition-colors"
                >
                  Job Seeker Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/job-seeker/applications"
                  className="hover:text-blue-600 transition-colors"
                >
                  Track Applications
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              For Employers
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link
                  to="/register/employer"
                  className="hover:text-blue-600 transition-colors"
                >
                  Employer Registration
                </Link>
              </li>
              <li>
                <Link
                  to="/employer/jobs/new"
                  className="hover:text-blue-600 transition-colors"
                >
                  Post a Vacancy
                </Link>
              </li>
              <li>
                <Link
                  to="/employer/jobs"
                  className="hover:text-blue-600 transition-colors"
                >
                  Manage Job Listings
                </Link>
              </li>
              <li>
                <Link
                  to="/employer/applications"
                  className="hover:text-blue-600 transition-colors"
                >
                  Review Applicants
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/about" className="hover:text-blue-600 transition-colors">
                  About Jobs&amp;Talentz
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-600 transition-colors">
                  Account Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/profile/job-seeker"
                  className="hover:text-blue-600 transition-colors"
                >
                  Candidate Profile &amp; CV
                </Link>
              </li>
              <li>
                <Link
                  to="/profile/employer"
                  className="hover:text-blue-600 transition-colors"
                >
                  Company Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Jobs&amp;Talentz Recruitment Platform. Built
            for modern hiring teams and candidates.
          </p>
          <p className="text-xs text-slate-400">
            JWT authentication &bull; Role-based access control &bull; Encrypted PDF CV storage
          </p>
        </div>
      </div>
    </footer>
  );
}
