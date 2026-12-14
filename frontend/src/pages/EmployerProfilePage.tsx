import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { EmployerProfileClient } from "@/components/EmployerProfileClient";

export function EmployerProfilePage() {
  const { user, employerProfile } = useAuth();
  if (!user || !employerProfile) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/dashboard/employer"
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
        initialCompany={employerProfile}
      />
    </div>
  );
}
