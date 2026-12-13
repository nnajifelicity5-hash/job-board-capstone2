import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { users } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";
import { handleZodError, jsonError } from "@/lib/api-helpers";
import { registerJobSeekerSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerJobSeekerSchema.parse(body);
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
        role: "job_seeker",
        phone: parsed.phone,
        location: parsed.location,
        headline: parsed.headline,
        skills: parsed.skills,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        location: users.location,
        headline: users.headline,
      });

    await setSessionCookie({
      userId: createdUser.id,
      email: createdUser.email,
      role: "job_seeker",
      fullName: createdUser.fullName,
    });

    return NextResponse.json(
      {
        user: createdUser,
        redirectTo: "/dashboard/job-seeker",
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    console.error("Job seeker registration error:", err);
    return jsonError("Unable to complete registration. Please try again.", 500);
  }
}
