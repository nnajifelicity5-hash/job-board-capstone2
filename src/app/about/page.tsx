import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Lock,
  Search,
  Users,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      {/* Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            About Jobs&amp;Talentz
          </span>
          <h1 className="mt-4 font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Transparent, Modern Recruitment Built for Real Hiring Outcomes
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Jobs&amp;Talentz bridges the gap between ambitious job seekers and verified
            employers across Nigeria with structured workflows, secure CV management,
            and real-time application tracking.
          </p>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-4">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Precision Job Discovery
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Filter opportunities by keyword, company, location, employment type, and
              career category to find roles tailored to your skills and availability.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-4">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Privacy-First CV Protection
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Every uploaded PDF CV is validated and stored privately. Only you and the
              specific employers whose vacancies you apply to can access your resume.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Live Pipeline Alignment
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Whenever an employer updates an application to Under Review, Shortlisted,
              Accepted, or Rejected, the candidate&apos;s tracker updates immediately.
            </p>
          </div>
        </div>

        {/* Workflow Summary */}
        <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm">
                <FileCheck2 className="h-4 w-4" />
                Candidate Journey
              </div>
              <h3 className="mt-2 font-heading text-2xl font-bold text-slate-900">
                From Profile to Offer
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  Create a candidate profile highlighting your skills, experience, and
                  education.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  Upload your PDF CV once or attach a tailored PDF per application.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  Apply with duplicate-submission protection and monitor every stage in
                  your Application Tracking dashboard.
                </li>
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm">
                <Building2 className="h-4 w-4" />
                Employer Journey
              </div>
              <h3 className="mt-2 font-heading text-2xl font-bold text-slate-900">
                Structured Talent Review
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
                  Build an authentic company profile with industry, size, and mission.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
                  Publish, edit, close, or delete vacancies with clear deadlines and
                  compensation ranges.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
                  Review candidate profiles, inspect PDF resumes, and record hiring
                  decisions efficiently.
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 pt-8">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Explore Open Jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register/job-seeker"
              className="inline-flex items-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Register as Job Seeker
            </Link>
            <Link
              href="/register/employer"
              className="inline-flex items-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Register as Employer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
