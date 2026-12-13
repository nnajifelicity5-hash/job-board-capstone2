import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles, jobListings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isValidUuid } from "@/lib/api-helpers";
import { JobFormClient } from "@/components/JobFormClient";

export const dynamic = "force-dynamic";

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/employer/jobs/${id}/edit`);
  if (user.role !== "employer") redirect("/dashboard/job-seeker");

  const db = await ensureDb();
  const [company] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!company) redirect("/profile/employer");

  const [job] = await db
    .select()
    .from(jobListings)
    .where(and(eq(jobListings.id, id), eq(jobListings.employerId, company.id)))
    .limit(1);

  if (!job) notFound();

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
          Edit Job Listing
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update vacancy details, application deadline, or open/closed status.
        </p>
      </div>

      <JobFormClient
        mode="edit"
        companyName={company.companyName}
        initialData={{
          id: job.id,
          title: job.title,
          category: job.category,
          location: job.location,
          employmentType: job.employmentType,
          salaryRange: job.salaryRange,
          description: job.description,
          qualifications: job.qualifications,
          skillsRequired: job.skillsRequired,
          applicationDeadline: job.applicationDeadline.toISOString().slice(0, 10),
          status: job.status,
        }}
      />
    </div>
  );
}
