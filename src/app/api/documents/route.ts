import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { uploadedDocuments } from "@/db/schema";
import { jsonError, requireJobSeeker } from "@/lib/api-helpers";
import { sanitizeFileName, storeCvFile, validatePdfBuffer } from "@/lib/storage";

export async function GET() {
  try {
    const { errorResponse, user } = await requireJobSeeker();
    if (errorResponse || !user) return errorResponse!;

    const db = await ensureDb();
    const documents = await db
      .select({
        id: uploadedDocuments.id,
        originalFileName: uploadedDocuments.originalFileName,
        mimeType: uploadedDocuments.mimeType,
        fileSizeBytes: uploadedDocuments.fileSizeBytes,
        storageProvider: uploadedDocuments.storageProvider,
        isDefaultCv: uploadedDocuments.isDefaultCv,
        uploadedAt: uploadedDocuments.uploadedAt,
      })
      .from(uploadedDocuments)
      .where(eq(uploadedDocuments.userId, user.id))
      .orderBy(desc(uploadedDocuments.uploadedAt));

    return NextResponse.json({ documents });
  } catch (err) {
    console.error("List documents error:", err);
    return jsonError("Unable to load uploaded CVs.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const { errorResponse, user } = await requireJobSeeker();
    if (errorResponse || !user) return errorResponse!;

    const formData = await req.formData();
    const file = formData.get("file");
    const makeDefault = formData.get("isDefaultCv") === "true";

    if (!(file instanceof File)) {
      return jsonError("Please attach a PDF file to upload.", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validation = validatePdfBuffer(file.name, file.type, buffer);
    if (!validation.valid) {
      return jsonError(validation.error, 400);
    }

    const safeName = sanitizeFileName(file.name);
    const stored = await storeCvFile(user.id, safeName, buffer);

    const db = await ensureDb();

    if (makeDefault) {
      await db
        .update(uploadedDocuments)
        .set({ isDefaultCv: false })
        .where(eq(uploadedDocuments.userId, user.id));
    }

    const [created] = await db
      .insert(uploadedDocuments)
      .values({
        userId: user.id,
        originalFileName: safeName,
        mimeType: "application/pdf",
        fileSizeBytes: buffer.byteLength,
        storageProvider: stored.storageProvider,
        storageKey: stored.storageKey,
        fileContentBase64: stored.fileContentBase64,
        isDefaultCv: makeDefault,
      })
      .returning({
        id: uploadedDocuments.id,
        originalFileName: uploadedDocuments.originalFileName,
        mimeType: uploadedDocuments.mimeType,
        fileSizeBytes: uploadedDocuments.fileSizeBytes,
        storageProvider: uploadedDocuments.storageProvider,
        isDefaultCv: uploadedDocuments.isDefaultCv,
        uploadedAt: uploadedDocuments.uploadedAt,
      });

    return NextResponse.json({ document: created }, { status: 201 });
  } catch (err) {
    console.error("Upload document error:", err);
    return jsonError("Unable to upload CV. Please try again.", 500);
  }
}
