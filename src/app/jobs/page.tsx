import { Suspense } from "react";
import { desc, eq, sql } from "drizzle-orm";
import { ensureDb } from "@/db/bootstrap";
import { applications, jobListings } from "@/db/schema";
import { BrowseJobsClient } from "@/components/BrowseJobsClient";

export const dynamic = "force-dynamic";

export default async function BrowseJobsPage() {
  const db = await ensureDb();

  const openJobs = await db
    .select({
      id: jobListings.id,
      employerId: jobListings.employerId,
      title: jobListings.title,
      companyName: jobListings.companyName,
      category: jobListings.category,
      location: jobListings.location,
      employmentType: jobListings.employmentType,
      salaryRange: jobListings.salaryRange,
      skillsRequired: jobListings.skillsRequired,
      applicationDeadline: jobListings.applicationDeadline,
      datePosted: jobListings.datePosted,
      status: jobListings.status,
      applicantCount: sql<number>`count(${applications.id})::int`,
    })
    .from(jobListings)
    .leftJoin(applications, eq(jobListings.id, applications.jobId))
    .where(eq(jobListings.status, "Open"))
    .groupBy(jobListings.id)
    .orderBy(desc(jobListings.datePosted));

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading job listings...
        </div>
      }
    >
      <BrowseJobsClient initialJobs={openJobs} />
    </Suspense>
  );
}
