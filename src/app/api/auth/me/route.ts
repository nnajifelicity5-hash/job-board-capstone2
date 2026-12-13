import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles, uploadedDocuments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const db = await ensureDb();

  if (user.role === "employer") {
    const [employerProfile] = await db
      .select()
      .from(employerProfiles)
      .where(eq(employerProfiles.userId, user.id))
      .limit(1);

    return NextResponse.json({
      user,
      employerProfile: employerProfile ?? null,
    });
  }

  const documents = await db
    .select({
      id: uploadedDocuments.id,
      originalFileName: uploadedDocuments.originalFileName,
      mimeType: uploadedDocuments.mimeType,
      fileSizeBytes: uploadedDocuments.fileSizeBytes,
      isDefaultCv: uploadedDocuments.isDefaultCv,
      uploadedAt: uploadedDocuments.uploadedAt,
    })
    .from(uploadedDocuments)
    .where(eq(uploadedDocuments.userId, user.id))
    .orderBy(desc(uploadedDocuments.uploadedAt));

  return NextResponse.json({
    user,
    documents,
  });
}
