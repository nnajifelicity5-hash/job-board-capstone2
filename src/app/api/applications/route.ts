import { and, desc, eq, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import {
  applications,
  employerProfiles,
  jobListings,
  uploadedDocuments,
  users,
} from "@/db/schema";
import {
  handleZodError,
  isValidUuid,
  jsonError,
  requireAuthenticatedUser,
  requireJobSeeker,
} from "@/lib/api-helpers";
import { isDeadlinePassed } from "@/lib/utils";
import { createApplicationSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    const { errorResponse, user } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    const db = await ensureDb();
    const { searchParams } = new URL(req.url);
    const jobIdFilter = searchParams.get("jobId")?.trim() || "";
    const statusFilter = searchParams.get("status")?.trim() || "";

    if (user.role === "job_seeker") {
      const conditions: SQL[] = [eq(applications.applicantId, user.id)];
      if (statusFilter && statusFilter !== "All") {
        conditions.push(eq(applications.status, statusFilter));
      }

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
          jobStatus: jobListings.status,
          employerId: jobListings.employerId,
        })
        .from(applications)
        .innerJoin(jobListings, eq(applications.jobId, jobListings.id))
        .innerJoin(uploadedDocuments, eq(applications.cvDocumentId, uploadedDocuments.id))
        .where(and(...conditions))
        .orderBy(desc(applications.appliedAt));

      return NextResponse.json({ applications: rows });
    }

    // Employer role: return applications ONLY for jobs owned by this employer
    const [employerProfile] = await db
      .select()
      .from(employerProfiles)
      .where(eq(employerProfiles.userId, user.id))
      .limit(1);

    if (!employerProfile) {
      return NextResponse.json({ applications: [] });
    }

    const conditions: SQL[] = [eq(jobListings.employerId, employerProfile.id)];
    if (jobIdFilter && jobIdFilter !== "All") {
      if (!isValidUuid(jobIdFilter)) {
        return jsonError("Invalid job filter.", 400);
      }
      conditions.push(eq(applications.jobId, jobIdFilter));
    }
    if (statusFilter && statusFilter !== "All") {
      conditions.push(eq(applications.status, statusFilter));
    }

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
      .where(and(...conditions))
      .orderBy(desc(applications.appliedAt));

    return NextResponse.json({ applications: rows });
  } catch (err) {
    console.error("List applications error:", err);
    return jsonError("Unable to load applications.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const { errorResponse, user } = await requireJobSeeker();
    if (errorResponse || !user) return errorResponse!;

    const body = await req.json();
    const parsed = createApplicationSchema.parse(body);

    const db = await ensureDb();

    // 1. Verify job exists, is open, and deadline has not passed
    const [job] = await db
      .select()
      .from(jobListings)
      .where(eq(jobListings.id, parsed.jobId))
      .limit(1);

    if (!job) {
      return jsonError("The selected job listing was not found.", 404);
    }
    if (job.status !== "Open") {
      return jsonError("This vacancy is currently closed for applications.", 400);
    }
    if (isDeadlinePassed(job.applicationDeadline)) {
      return jsonError("The application deadline for this vacancy has passed.", 400);
    }

    // 2. Verify CV belongs to the authenticated job seeker
    const [doc] = await db
      .select({ id: uploadedDocuments.id })
      .from(uploadedDocuments)
      .where(
        and(
          eq(uploadedDocuments.id, parsed.cvDocumentId),
          eq(uploadedDocuments.userId, user.id)
        )
      )
      .limit(1);

    if (!doc) {
      return jsonError("Selected CV document was not found in your account.", 400);
    }

    // 3. Prevent duplicate applications for the same vacancy
    const [existing] = await db
      .select({ id: applications.id })
      .from(applications)
      .where(
        and(eq(applications.jobId, parsed.jobId), eq(applications.applicantId, user.id))
      )
      .limit(1);

    if (existing) {
      return jsonError(
        "You have already submitted an application for this vacancy.",
        409
      );
    }

    const [created] = await db
      .insert(applications)
      .values({
        jobId: parsed.jobId,
        applicantId: user.id,
        cvDocumentId: parsed.cvDocumentId,
        coverLetter: parsed.coverLetter,
        portfolioUrl: parsed.portfolioUrl,
        expectedSalary: parsed.expectedSalary,
        yearsOfExperience: parsed.yearsOfExperience,
        availability: parsed.availability,
        status: "Pending",
      })
      .returning();

    return NextResponse.json({ application: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("Create application error:", err);
    return jsonError("Unable to submit your application. Please try again.", 500);
  }
}
