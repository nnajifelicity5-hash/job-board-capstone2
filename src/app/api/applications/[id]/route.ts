import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { applications, jobListings } from "@/db/schema";
import {
  handleZodError,
  isValidUuid,
  jsonError,
  requireEmployerWithProfile,
} from "@/lib/api-helpers";
import { updateApplicationStatusSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid application ID.", 400);
    }

    const { errorResponse, employerProfile } = await requireEmployerWithProfile();
    if (errorResponse || !employerProfile) return errorResponse!;

    const body = await req.json();
    const parsed = updateApplicationStatusSchema.parse(body);

    const db = await ensureDb();
    const [existing] = await db
      .select({
        id: applications.id,
        employerId: jobListings.employerId,
      })
      .from(applications)
      .innerJoin(jobListings, eq(applications.jobId, jobListings.id))
      .where(eq(applications.id, id))
      .limit(1);

    if (!existing) {
      return jsonError("Application not found.", 404);
    }
    if (existing.employerId !== employerProfile.id) {
      return jsonError(
        "You do not have permission to update this application.",
        403
      );
    }

    const updateValues: {
      status: string;
      updatedAt: Date;
      employerNotes?: string;
    } = {
      status: parsed.status,
      updatedAt: new Date(),
    };

    if (typeof parsed.employerNotes === "string") {
      updateValues.employerNotes = parsed.employerNotes;
    }

    const [updated] = await db
      .update(applications)
      .set(updateValues)
      .where(and(eq(applications.id, id)))
      .returning();

    return NextResponse.json({ application: updated });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("Update application status error:", err);
    return jsonError("Unable to update application status.", 500);
  }
}
