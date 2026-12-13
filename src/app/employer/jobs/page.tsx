import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import { ArrowLeft, PlusCircle } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { applications, employerProfiles, jobListings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { ManageJobsClient } from "@/components/ManageJobsClient";

export const dynamic = "force-dynamic";

export default async function ManageJobListingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/employer/jobs");
  if (user.role !== "employer") redirect("/dashboard/job-seeker");

  const db = await ensureDb();
  const [company] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!company) redirect("/profile/employer");

  const myJobs = await db
    .select({
      id: jobListings.id,
      title: jobListings.title,
      category: jobListings.category,
      location: jobListings.location,
      employmentType: jobListings.employmentType,
      salaryRange: jobListings.salaryRange,
      status: jobListings.status,
      datePosted: jobListings.datePosted,
      applicationDeadline: jobListings.applicationDeadline,
      applicantCount: sql<number>`count(${applications.id})::int`,
    })
    .from(jobListings)
    .leftJoin(applications, eq(jobListings.id, applications.jobId))
    .where(eq(jobListings.employerId, company.id))
    .groupBy(jobListings.id)
    .orderBy(desc(jobListings.datePosted));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            href="/dashboard/employer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Employer Dashboard
          </Link>
          <h1 className="font-heading text-3xl font-bold text-slate-900">
            Manage Job Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Edit, close, or remove vacancies published by{" "}
            <strong>{company.companyName}</strong>.
          </p>
        </div>

        <Link
          href="/employer/jobs/new"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors self-start"
        >
          <PlusCircle className="h-4 w-4" />
          Post a New Job
        </Link>
      </div>

      <ManageJobsClient initialJobs={myJobs} />
    </div>
  );
}
