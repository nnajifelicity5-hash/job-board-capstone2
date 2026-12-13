import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { JobFormClient } from "@/components/JobFormClient";

export const dynamic = "force-dynamic";

export default async function PostJobPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/employer/jobs/new");
  if (user.role !== "employer") redirect("/dashboard/job-seeker");

  const db = await ensureDb();
  const [company] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!company) redirect("/profile/employer");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Jobs
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Post a New Job Vacancy
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish an open role under <strong>{company.companyName}</strong> to start
          receiving candidate applications.
        </p>
      </div>

      <JobFormClient mode="create" companyName={company.companyName} />
    </div>
  );
}
