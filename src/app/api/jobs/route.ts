import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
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

export async function GET(req: Request) {
  try {
    const db = await ensureDb();
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q")?.trim() || "";
    const location = searchParams.get("location")?.trim() || "";
    const employmentType = searchParams.get("employmentType")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const statusParam = searchParams.get("status")?.trim() || "";
    const employerId = searchParams.get("employerId")?.trim() || "";
    const mine = searchParams.get("mine") === "true";

    const conditions: SQL[] = [];

    if (mine) {
      const user = await getCurrentUser();
      if (!user || user.role !== "employer") {
        return jsonError("Employer authentication required.", 401);
      }
      const [profile] = await db
        .select({ id: employerProfiles.id })
        .from(employerProfiles)
        .where(eq(employerProfiles.userId, user.id))
        .limit(1);
      if (!profile) {
        return NextResponse.json({ jobs: [] });
      }
      conditions.push(eq(jobListings.employerId, profile.id));
    } else if (employerId) {
      if (!isValidUuid(employerId)) {
        return jsonError("Invalid employer filter.", 400);
      }
      conditions.push(eq(jobListings.employerId, employerId));
    }

    // Default public browsing to Open listings unless mine=true or explicit status='all'
    if (statusParam === "all") {
      // no status filter
    } else if (statusParam === "Open" || statusParam === "Closed") {
      conditions.push(eq(jobListings.status, statusParam));
    } else if (!mine) {
      conditions.push(eq(jobListings.status, "Open"));
    }

    if (q) {
      const pattern = `%${q}%`;
      const searchCond = or(
        ilike(jobListings.title, pattern),
        ilike(jobListings.companyName, pattern),
        ilike(jobListings.description, pattern),
        ilike(jobListings.skillsRequired, pattern),
        ilike(jobListings.category, pattern)
      );
      if (searchCond) conditions.push(searchCond);
    }

    if (location && location !== "All") {
      conditions.push(ilike(jobListings.location, `%${location}%`));
    }

    if (employmentType && employmentType !== "All") {
      conditions.push(eq(jobListings.employmentType, employmentType));
    }

    if (category && category !== "All") {
      conditions.push(eq(jobListings.category, category));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await db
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
        companyIndustry: employerProfiles.industry,
        companySize: employerProfiles.companySize,
        applicantCount: sql<number>`count(${applications.id})::int`,
      })
      .from(jobListings)
      .innerJoin(employerProfiles, eq(jobListings.employerId, employerProfiles.id))
      .leftJoin(applications, eq(jobListings.id, applications.jobId))
      .where(whereClause)
      .groupBy(jobListings.id, employerProfiles.industry, employerProfiles.companySize)
      .orderBy(desc(jobListings.datePosted));

    return NextResponse.json({ jobs: rows });
  } catch (err) {
    console.error("Fetch jobs error:", err);
    return jsonError("Unable to load job listings.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const { errorResponse, employerProfile } = await requireEmployerWithProfile();
    if (errorResponse || !employerProfile) return errorResponse!;

    const body = await req.json();
    const parsed = jobListingSchema.parse(body);

    const deadlineDate = new Date(parsed.applicationDeadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      return jsonError("Invalid application deadline date.", 400);
    }

    const db = await ensureDb();
    const [created] = await db
      .insert(jobListings)
      .values({
        employerId: employerProfile.id,
        title: parsed.title,
        companyName: employerProfile.companyName,
        category: parsed.category,
        description: parsed.description,
        location: parsed.location,
        employmentType: parsed.employmentType,
        salaryRange: parsed.salaryRange,
        qualifications: parsed.qualifications,
        skillsRequired: parsed.skillsRequired,
        applicationDeadline: deadlineDate,
        status: parsed.status,
      })
      .returning();

    return NextResponse.json({ job: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("Create job error:", err);
    return jsonError("Unable to publish job listing.", 500);
  }
}
