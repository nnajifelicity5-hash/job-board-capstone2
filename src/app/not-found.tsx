import Link from "next/link";
import { ArrowLeft, Briefcase } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-5">
        <Briefcase className="h-7 w-7" />
      </div>
      <h1 className="font-heading text-3xl font-bold text-slate-900">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The job listing or page you requested could not be found or may have been removed.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back Home
        </Link>
        <Link
          href="/jobs"
          className="inline-flex items-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse Jobs
        </Link>
      </div>
    </div>
  );
}
