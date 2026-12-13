import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles, jobListings } from "@/db/schema";
import { isValidUuid, jsonError } from "@/lib/api-helpers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid company ID.", 400);
    }

    const db = await ensureDb();
    const [company] = await db
      .select()
      .from(employerProfiles)
      .where(eq(employerProfiles.id, id))
      .limit(1);

    if (!company) {
      return jsonError("Company profile not found.", 404);
    }

    const jobs = await db
      .select()
      .from(jobListings)
      .where(eq(jobListings.employerId, company.id))
      .orderBy(desc(jobListings.datePosted));

    return NextResponse.json({
      company,
      jobs: jobs.filter((j) => j.status === "Open"),
    });
  } catch (err) {
    console.error("Get company error:", err);
    return jsonError("Unable to load company profile.", 500);
  }
}
