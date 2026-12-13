import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles } from "@/db/schema";
import { getCurrentUser } from "./auth";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function jsonError(message: string, status = 400, fieldErrors?: Record<string, string[]>) {
  return NextResponse.json(
    {
      error: message,
      ...(fieldErrors ? { fieldErrors } : {}),
    },
    { status }
  );
}

export function handleZodError(err: ZodError) {
  const flattened = err.flatten();
  const firstIssueMessage = err.issues[0]?.message;
  const message =
    firstIssueMessage || flattened.formErrors[0] || "Invalid input provided.";
  return jsonError(message, 400, flattened.fieldErrors as Record<string, string[]>);
}

export async function requireAuthenticatedUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { errorResponse: jsonError("Authentication required. Please log in.", 401), user: null };
  }
  return { errorResponse: null, user };
}

export async function requireJobSeeker() {
  const { errorResponse, user } = await requireAuthenticatedUser();
  if (errorResponse || !user) {
    return { errorResponse: errorResponse ?? jsonError("Unauthorized.", 401), user: null };
  }
  if (user.role !== "job_seeker") {
    return {
      errorResponse: jsonError("This action is restricted to Job Seeker accounts.", 403),
      user: null,
    };
  }
  return { errorResponse: null, user };
}

export async function requireEmployerWithProfile() {
  const { errorResponse, user } = await requireAuthenticatedUser();
  if (errorResponse || !user) {
    return {
      errorResponse: errorResponse ?? jsonError("Unauthorized.", 401),
      user: null,
      employerProfile: null,
    };
  }
  if (user.role !== "employer") {
    return {
      errorResponse: jsonError("This action is restricted to Employer accounts.", 403),
      user: null,
      employerProfile: null,
    };
  }

  const db = await ensureDb();
  const [employerProfile] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!employerProfile) {
    return {
      errorResponse: jsonError("Employer company profile not found.", 404),
      user: null,
      employerProfile: null,
    };
  }

  return { errorResponse: null, user, employerProfile };
}
