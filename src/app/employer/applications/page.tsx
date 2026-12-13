import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import {
  applications,
  employerProfiles,
  jobListings,
  uploadedDocuments,
  users,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { EmployerApplicationsClient } from "@/components/EmployerApplicationsClient";

export const dynamic = "force-dynamic";

export default async function EmployerApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ jobId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/employer/applications");
  if (user.role !== "employer") redirect("/dashboard/job-seeker/applications");

  const { jobId } = await searchParams;

  const db = await ensureDb();
  const [company] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!company) redirect("/profile/employer");

  const jobs = await db
    .select({
      id: jobListings.id,
      title: jobListings.title,
    })
    .from(jobListings)
    .where(eq(jobListings.employerId, company.id))
    .orderBy(desc(jobListings.datePosted));

  const rows = await db
    .select({
      id: applications.id,
      jobId: applications.jobId,
      applicantId: applications.applicantId,
      status: applications.status,
      coverLetter: applications.coverLetter,
      portfolioUrl: applications.portfolioUrl,
      expectedSalary: applications.expectedSalary,
      yearsOfExperience: applications.yearsOfExperience,
      availability: applications.availability,
      employerNotes: applications.employerNotes,
      appliedAt: applications.appliedAt,
      updatedAt: applications.updatedAt,
      jobTitle: jobListings.title,
      jobLocation: jobListings.location,
      employmentType: jobListings.employmentType,
      cvDocumentId: uploadedDocuments.id,
      cvFileName: uploadedDocuments.originalFileName,
      cvFileSize: uploadedDocuments.fileSizeBytes,
      applicantName: users.fullName,
      applicantEmail: users.email,
      applicantPhone: users.phone,
      applicantLocation: users.location,
      applicantHeadline: users.headline,
      applicantBio: users.bio,
      applicantSkills: users.skills,
      applicantExperience: users.experienceSummary,
      applicantEducation: users.educationSummary,
    })
    .from(applications)
    .innerJoin(jobListings, eq(applications.jobId, jobListings.id))
    .innerJoin(users, eq(applications.applicantId, users.id))
    .innerJoin(uploadedDocuments, eq(applications.cvDocumentId, uploadedDocuments.id))
    .where(eq(jobListings.employerId, company.id))
    .orderBy(desc(applications.appliedAt));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/dashboard/employer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employer Dashboard
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Review Candidate Applications
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Evaluate applicant profiles, inspect uploaded PDF CVs, and update hiring
          statuses for <strong>{company.companyName}</strong>.
        </p>
      </div>

      <EmployerApplicationsClient
        initialApplications={rows}
        jobs={jobs}
        initialJobFilter={jobId || "All"}
      />
    </div>
  );
}
