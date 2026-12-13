import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { applications, employerProfiles, jobListings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  handleZodError,
  isValidUuid,
  jsonError,
  requireEmployerWithProfile,
} from "@/lib/api-helpers";
import { jobListingSchema } from "@/lib/validation";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid job listing ID.", 400);
    }

    const db = await ensureDb();
    const [row] = await db
      .select({
        id: jobListings.id,
        employerId: jobListings.employerId,
        title: jobListings.title,
        companyName: jobListings.companyName,
        category: jobListings.category,
        description: jobListings.description,
        location: jobListings.location,
        employmentType: jobListings.employmentType,
        salaryRange: jobListings.salaryRange,
        qualifications: jobListings.qualifications,
        skillsRequired: jobListings.skillsRequired,
        applicationDeadline: jobListings.applicationDeadline,
        status: jobListings.status,
        datePosted: jobListings.datePosted,
        updatedAt: jobListings.updatedAt,
        company: {
          id: employerProfiles.id,
          companyName: employerProfiles.companyName,
          industry: employerProfiles.industry,
          companySize: employerProfiles.companySize,
          website: employerProfiles.website,
          location: employerProfiles.location,
          foundedYear: employerProfiles.foundedYear,
          description: employerProfiles.description,
        },
        applicantCount: sql<number>`count(${applications.id})::int`,
      })
      .from(jobListings)
      .innerJoin(employerProfiles, eq(jobListings.employerId, employerProfiles.id))
      .leftJoin(applications, eq(jobListings.id, applications.jobId))
      .where(eq(jobListings.id, id))
      .groupBy(jobListings.id, employerProfiles.id)
      .limit(1);

    if (!row) {
      return jsonError("Job listing not found.", 404);
    }

    const user = await getCurrentUser();
    let existingApplication: { id: string; status: string; appliedAt: Date } | null = null;
    if (user && user.role === "job_seeker") {
      const [app] = await db
        .select({
          id: applications.id,
          status: applications.status,
          appliedAt: applications.appliedAt,
        })
        .from(applications)
        .where(and(eq(applications.jobId, id), eq(applications.applicantId, user.id)))
        .limit(1);
      existingApplication = app ?? null;
    }

    return NextResponse.json({
      job: row,
      existingApplication,
    });
  } catch (err) {
    console.error("Get job details error:", err);
    return jsonError("Unable to load job details.", 500);
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid job listing ID.", 400);
    }

    const { errorResponse, employerProfile } = await requireEmployerWithProfile();
    if (errorResponse || !employerProfile) return errorResponse!;

    const db = await ensureDb();
    const [existing] = await db
      .select()
      .from(jobListings)
      .where(eq(jobListings.id, id))
      .limit(1);

    if (!existing) {
      return jsonError("Job listing not found.", 404);
    }
    if (existing.employerId !== employerProfile.id) {
      return jsonError("You do not have permission to edit this job listing.", 403);
    }

    const body = await req.json();
    const parsed = jobListingSchema.parse(body);

    const [updated] = await db
      .update(jobListings)
      .set({
        title: parsed.title,
        companyName: employerProfile.companyName,
        category: parsed.category,
        description: parsed.description,
        location: parsed.location,
        employmentType: parsed.employmentType,
        salaryRange: parsed.salaryRange,
        qualifications: parsed.qualifications,
        skillsRequired: parsed.skillsRequired,
        applicationDeadline: new Date(parsed.applicationDeadline),
        status: parsed.status,
        updatedAt: new Date(),
      })
      .where(and(eq(jobListings.id, id), eq(jobListings.employerId, employerProfile.id)))
      .returning();

    return NextResponse.json({ job: updated });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("Update job listing error:", err);
    return jsonError("Unable to update job listing.", 500);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid job listing ID.", 400);
    }

    const { errorResponse, employerProfile } = await requireEmployerWithProfile();
    if (errorResponse || !employerProfile) return errorResponse!;

    const db = await ensureDb();
    const [existing] = await db
      .select()
      .from(jobListings)
      .where(eq(jobListings.id, id))
      .limit(1);

    if (!existing) {
      return jsonError("Job listing not found.", 404);
    }
    if (existing.employerId !== employerProfile.id) {
      return jsonError("You do not have permission to delete this job listing.", 403);
    }

    await db
      .delete(jobListings)
      .where(and(eq(jobListings.id, id), eq(jobListings.employerId, employerProfile.id)));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete job listing error:", err);
    return jsonError("Unable to delete job listing.", 500);
  }
}
