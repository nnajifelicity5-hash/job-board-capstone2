import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles, users } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";
import { handleZodError, jsonError } from "@/lib/api-helpers";
import { registerEmployerSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerEmployerSchema.parse(body);
    const normalizedEmail = parsed.email.toLowerCase();

    const db = await ensureDb();
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing) {
      return jsonError("An account with this email address already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(parsed.password, 10);

    const [createdUser] = await db
      .insert(users)
      .values({
        email: normalizedEmail,
        passwordHash,
        fullName: parsed.fullName,
        role: "employer",
        phone: parsed.phone,
        location: parsed.companyLocation,
        headline: `Recruiter at ${parsed.companyName}`,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
      });

    const [createdCompany] = await db
      .insert(employerProfiles)
      .values({
        userId: createdUser.id,
        companyName: parsed.companyName,
        industry: parsed.industry,
        companySize: parsed.companySize,
        website: parsed.website,
        location: parsed.companyLocation,
        description: parsed.companyDescription,
      })
      .returning();

    await setSessionCookie({
      userId: createdUser.id,
      email: createdUser.email,
      role: "employer",
      fullName: createdUser.fullName,
    });

    return NextResponse.json(
      {
        user: createdUser,
        employerProfile: createdCompany,
        redirectTo: "/dashboard/employer",
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    console.error("Employer registration error:", err);
    return jsonError("Unable to complete employer registration. Please try again.", 500);
  }
}
