import { and, eq } from "drizzle-orm";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import {
  applications,
  employerProfiles,
  jobListings,
  uploadedDocuments,
} from "@/db/schema";
import {
  isValidUuid,
  jsonError,
  requireAuthenticatedUser,
  requireJobSeeker,
} from "@/lib/api-helpers";
import { loadCvBuffer } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid document ID.", 400);
    }

    const { errorResponse, user } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    const db = await ensureDb();
    const [doc] = await db
      .select()
      .from(uploadedDocuments)
      .where(eq(uploadedDocuments.id, id))
      .limit(1);

    if (!doc) {
      return jsonError("Document not found.", 404);
    }

    let authorized = doc.userId === user.id;

    if (!authorized && user.role === "employer") {
      const [match] = await db
        .select({ applicationId: applications.id })
        .from(applications)
        .innerJoin(jobListings, eq(applications.jobId, jobListings.id))
        .innerJoin(employerProfiles, eq(jobListings.employerId, employerProfiles.id))
        .where(
          and(
            eq(applications.cvDocumentId, doc.id),
            eq(employerProfiles.userId, user.id)
          )
        )
        .limit(1);

      authorized = Boolean(match);
    }

    if (!authorized) {
      return jsonError("You do not have permission to access this CV document.", 403);
    }

    const buffer = await loadCvBuffer(doc);
    const { searchParams } = new URL(req.url);
    const forceDownload = searchParams.get("download") === "1";
    const disposition = forceDownload ? "attachment" : "inline";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${doc.originalFileName}"`,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Download CV error:", err);
    return jsonError("Unable to retrieve CV document.", 500);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonError("Invalid document ID.", 400);
    }

    const { errorResponse, user } = await requireJobSeeker();
    if (errorResponse || !user) return errorResponse!;

    const db = await ensureDb();
    const [doc] = await db
      .select()
      .from(uploadedDocuments)
      .where(and(eq(uploadedDocuments.id, id), eq(uploadedDocuments.userId, user.id)))
      .limit(1);

    if (!doc) {
      return jsonError("Document not found.", 404);
    }

    const [attachedApp] = await db
      .select({ id: applications.id })
      .from(applications)
      .where(eq(applications.cvDocumentId, doc.id))
      .limit(1);

    if (attachedApp) {
      return jsonError(
        "This CV is attached to an existing job application and cannot be deleted.",
        409
      );
    }

    await db
      .delete(uploadedDocuments)
      .where(and(eq(uploadedDocuments.id, id), eq(uploadedDocuments.userId, user.id)));

    if (doc.storageProvider === "local") {
      const localPath = path.join(process.cwd(), ".data", "uploads", doc.storageKey);
      await fs.unlink(localPath).catch(() => undefined);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete document error:", err);
    return jsonError("Unable to delete document.", 500);
  }
}
