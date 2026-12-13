import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { users } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";
import { handleZodError, jsonError, requireJobSeeker } from "@/lib/api-helpers";
import { updateJobSeekerProfileSchema } from "@/lib/validation";

export async function PUT(req: Request) {
  try {
    const { errorResponse, user } = await requireJobSeeker();
    if (errorResponse || !user) return errorResponse!;

    const body = await req.json();
    const parsed = updateJobSeekerProfileSchema.parse(body);

    const db = await ensureDb();
    const [updated] = await db
      .update(users)
      .set({
        fullName: parsed.fullName,
        phone: parsed.phone,
        location: parsed.location,
        headline: parsed.headline,
        bio: parsed.bio,
        skills: parsed.skills,
        experienceSummary: parsed.experienceSummary,
        educationSummary: parsed.educationSummary,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        phone: users.phone,
        location: users.location,
        headline: users.headline,
        bio: users.bio,
        skills: users.skills,
        experienceSummary: users.experienceSummary,
        educationSummary: users.educationSummary,
      });

    await setSessionCookie({
      userId: updated.id,
      email: updated.email,
      role: "job_seeker",
      fullName: updated.fullName,
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("Update job seeker profile error:", err);
    return jsonError("Unable to update your profile.", 500);
  }
}
