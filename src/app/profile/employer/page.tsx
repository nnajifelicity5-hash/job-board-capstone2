import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { EmployerProfileClient } from "@/components/EmployerProfileClient";

export const dynamic = "force-dynamic";

export default async function EmployerProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile/employer");
  if (user.role !== "employer") redirect("/profile/job-seeker");

  const db = await ensureDb();
  const [company] = await db
    .select()
    .from(employerProfiles)
    .where(eq(employerProfiles.userId, user.id))
    .limit(1);

  if (!company) {
    redirect("/dashboard/employer");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/dashboard/employer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employer Dashboard
        </Link>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Employer Company Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your organization&apos;s public profile and hiring contact details.
        </p>
      </div>

      <EmployerProfileClient
        initialFullName={user.fullName}
        initialEmail={user.email}
        initialPhone={user.phone}
        initialCompany={company}
      />
    </div>
  );
}
