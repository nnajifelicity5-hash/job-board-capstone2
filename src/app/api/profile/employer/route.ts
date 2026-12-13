import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles, jobListings, users } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";
import { handleZodError, jsonError, requireEmployerWithProfile } from "@/lib/api-helpers";
import { updateEmployerProfileSchema } from "@/lib/validation";

export async function PUT(req: Request) {
  try {
    const { errorResponse, user, employerProfile } = await requireEmployerWithProfile();
    if (errorResponse || !user || !employerProfile) return errorResponse!;

    const body = await req.json();
    const parsed = updateEmployerProfileSchema.parse(body);

    const db = await ensureDb();

    const [updatedUser] = await db
      .update(users)
      .set({
        fullName: parsed.fullName,
        phone: parsed.phone,
        location: parsed.location,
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
      });

    const [updatedProfile] = await db
      .update(employerProfiles)
      .set({
        companyName: parsed.companyName,
        industry: parsed.industry,
        companySize: parsed.companySize,
        website: parsed.website,
        location: parsed.location,
        foundedYear: parsed.foundedYear,
        description: parsed.description,
        updatedAt: new Date(),
      })
      .where(eq(employerProfiles.id, employerProfile.id))
      .returning();

    // Keep companyName synchronized across this employer's job listings
    if (parsed.companyName !== employerProfile.companyName) {
      await db
        .update(jobListings)
        .set({ companyName: parsed.companyName, updatedAt: new Date() })
        .where(eq(jobListings.employerId, employerProfile.id));
    }

    await setSessionCookie({
      userId: updatedUser.id,
      email: updatedUser.email,
      role: "employer",
      fullName: updatedUser.fullName,
    });

    return NextResponse.json({
      user: updatedUser,
      employerProfile: updatedProfile,
    });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    console.error("Update employer profile error:", err);
    return jsonError("Unable to update company profile.", 500);
  }
}
