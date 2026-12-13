import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { users } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";
import { handleZodError, jsonError } from "@/lib/api-helpers";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const normalizedEmail = parsed.email.toLowerCase();

    const db = await ensureDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!user) {
      return jsonError("Invalid email or password.", 401);
    }

    const passwordMatches = await bcrypt.compare(parsed.password, user.passwordHash);
    if (!passwordMatches) {
      return jsonError("Invalid email or password.", 401);
    }

    const role = user.role === "employer" ? "employer" : "job_seeker";

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role,
      fullName: user.fullName,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role,
      },
      redirectTo: role === "employer" ? "/dashboard/employer" : "/dashboard/job-seeker",
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    console.error("Login error:", err);
    return jsonError("Unable to sign in right now. Please try again.", 500);
  }
}
