import Link from "next/link";
import { ArrowRight, Building2, User } from "lucide-react";

export default function RegisterChooserPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center mb-10">
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Create Your Jobs&amp;Talentz Account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Choose the account type that matches how you want to use the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Link
          href="/register/job-seeker"
          className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-xs hover:border-blue-400 hover:shadow-md transition-all"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-5">
            <User className="h-6 w-6" />
          </div>
          <h2 className="font-heading text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
            I am a Job Seeker
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Build your candidate profile, upload your PDF CV, apply to open roles, and
            track real-time status updates.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
            Register as Job Seeker
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </Link>

        <Link
          href="/register/employer"
          className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-xs hover:border-indigo-400 hover:shadow-md transition-all"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-5">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="font-heading text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
            I am an Employer
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Create your company profile, publish vacancies, review candidate CVs, and
            shortlist or hire applicants.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
            Register as Employer
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </Link>
      </div>
    </div>
  );
}
