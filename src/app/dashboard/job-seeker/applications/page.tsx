import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, Search } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { applications, jobListings, uploadedDocuments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { JobSeekerApplicationsClient } from "@/components/JobSeekerApplicationsClient";

export const dynamic = "force-dynamic";

export default async function ApplicationTrackingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/job-seeker/applications");
  if (user.role !== "job_seeker") redirect("/dashboard/employer");

  const db = await ensureDb();
  const rows = await db
    .select({
      id: applications.id,
      jobId: applications.jobId,
      status: applications.status,
      coverLetter: applications.coverLetter,
      portfolioUrl: applications.portfolioUrl,
      expectedSalary: applications.expectedSalary,
      yearsOfExperience: applications.yearsOfExperience,
      availability: applications.availability,
      appliedAt: applications.appliedAt,
      updatedAt: applications.updatedAt,
      cvDocumentId: uploadedDocuments.id,
      cvFileName: uploadedDocuments.originalFileName,
      cvFileSize: uploadedDocuments.fileSizeBytes,
      jobTitle: jobListings.title,
      companyName: jobListings.companyName,
      jobLocation: jobListings.location,
      employmentType: jobListings.employmentType,
      salaryRange: jobListings.salaryRange,
      employerId: jobListings.employerId,
    })
    .from(applications)
    .innerJoin(jobListings, eq(applications.jobId, jobListings.id))
    .innerJoin(uploadedDocuments, eq(applications.cvDocumentId, uploadedDocuments.id))
    .where(eq(applications.applicantId, user.id))
    .orderBy(desc(applications.appliedAt));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link
            href="/dashboard/job-seeker"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="font-heading text-3xl font-bold text-slate-900">
            Application Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor every submitted application and view live status updates from
            employers.
          </p>
        </div>

        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors self-start"
        >
          <Search className="h-4 w-4" />
          Find More Jobs
        </Link>
      </div>

      <JobSeekerApplicationsClient applications={rows} />
    </div>
  );
}
