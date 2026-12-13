import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { uploadedDocuments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import type { UserRole } from "@/lib/constants";
import { JobSeekerProfileClient } from "@/components/JobSeekerProfileClient";

export const dynamic = "force-dynamic";

export default async function JobSeekerProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile/job-seeker");
  if (user.role !== "job_seeker") redirect("/profile/employer");

  const db = await ensureDb();
  const docs = await db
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/dashboard/job-seeker"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Job Seeker Profile &amp; CV
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your professional details and PDF resume up to date.
        </p>
      </div>

      <JobSeekerProfileClient
        initialUser={{ ...user, role: user.role as UserRole }}
        initialDocuments={docs.map((d) => ({
          ...d,
          uploadedAt: d.uploadedAt.toISOString(),
        }))}
      />
    </div>
  );
}
