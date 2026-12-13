"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  Send,
  Upload,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { ApplicationStatusBadge } from "./StatusBadge";
import { MAX_CV_FILE_SIZE_BYTES, MAX_CV_FILE_SIZE_LABEL } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";

interface ExistingApplicationInfo {
  id: string;
  status: string;
  appliedAt: string | Date;
}

export function JobApplyPanel({
  jobId,
  jobTitle,
  companyName,
  employerId,
  jobStatus,
  deadlinePassed,
  initialExistingApplication,
}: {
  jobId: string;
  jobTitle: string;
  companyName: string;
  employerId: string;
  jobStatus: string;
  deadlinePassed: boolean;
  initialExistingApplication: ExistingApplicationInfo | null;
}) {
  const router = useRouter();
  const { user, employerProfile, documents, loading: authLoading, refreshAuth } = useAuth();
  const { showToast } = useToast();

  const [existingApp, setExistingApp] = useState<ExistingApplicationInfo | null>(
    initialExistingApplication
  );
  const [selectedCvId, setSelectedCvId] = useState<string>("");
  const [uploadingCv, setUploadingCv] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [availability, setAvailability] = useState("2 weeks notice");

  useEffect(() => {
    if (documents.length > 0 && !selectedCvId) {
      const def = documents.find((d) => d.isDefaultCv) ?? documents[0];
      setSelectedCvId(def.id);
    }
  }, [documents, selectedCvId]);

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Only PDF files (.pdf) are accepted for CVs.");
      return;
    }
    if (file.size > MAX_CV_FILE_SIZE_BYTES) {
      setErrorMsg(`File is too large. Maximum CV size is ${MAX_CV_FILE_SIZE_LABEL}.`);
      return;
    }

    setUploadingCv(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("isDefaultCv", documents.length === 0 ? "true" : "false");

      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to upload PDF CV.");
        return;
      }

      await refreshAuth();
      setSelectedCvId(data.document.id);
      showToast({
        type: "success",
        title: "CV uploaded securely",
        description: `${data.document.originalFileName} is ready to attach.`,
      });
    } catch {
      setErrorMsg("Network error while uploading CV. Please try again.");
    } finally {
      setUploadingCv(false);
      e.target.value = "";
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!selectedCvId) {
      setErrorMsg("Please upload or select a PDF CV before submitting.");
      return;
    }
    if (coverLetter.trim().length < 20) {
      setErrorMsg("Please write a cover letter of at least 20 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          cvDocumentId: selectedCvId,
          coverLetter,
          portfolioUrl,
          expectedSalary,
          yearsOfExperience,
          availability,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit application.");
        return;
      }

      setExistingApp({
        id: data.application.id,
        status: data.application.status,
        appliedAt: data.application.appliedAt,
      });
      showToast({
        type: "success",
        title: "Application submitted!",
        description: `Your application to ${companyName} has been received.`,
      });
      router.refresh();
    } catch {
      setErrorMsg("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  // Already applied confirmation state
  if (existingApp) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-heading text-lg font-bold text-slate-900">
              Application Submitted
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              You applied for <strong>{jobTitle}</strong> on{" "}
              {formatDate(existingApp.appliedAt)}. Duplicate submissions are prevented to
              keep your profile clean.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-slate-500">Current Status:</span>
              <ApplicationStatusBadge status={existingApp.status} />
            </div>
            <Link
              href="/dashboard/job-seeker/applications"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Track My Application
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Vacancy closed or expired
  if (jobStatus !== "Open" || deadlinePassed) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">
              Applications Closed
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {jobStatus !== "Open"
                ? "This vacancy is no longer accepting applications."
                : "The application deadline for this role has passed."}
            </p>
            <Link
              href="/jobs"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Browse other open roles &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold uppercase tracking-wider">
          <Lock className="h-3.5 w-3.5" />
          Candidate Application
        </div>
        <h3 className="mt-2 font-heading text-lg font-bold text-slate-900">
          Interested in this role?
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Sign in with your Job Seeker account to upload your PDF CV and submit your
          application to {companyName}.
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={`/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            Sign In to Apply
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/register/job-seeker"
            className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Create Job Seeker Account
          </Link>
        </div>
      </div>
    );
  }

  // Signed in as Employer
  if (user.role === "employer") {
    const isOwner = employerProfile?.id === employerId;
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="font-heading text-base font-bold text-slate-900">
          {isOwner ? "Your Company Listing" : "Employer Account Active"}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          {isOwner
            ? "You posted this vacancy. Review incoming applicants or update listing details from your employer workspace."
            : "You are signed in as an Employer. Switch to a Job Seeker account to apply for vacancies."}
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {isOwner ? (
            <>
              <Link
                href={`/employer/applications?jobId=${jobId}`}
                className="flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Review Applicants
              </Link>
              <Link
                href={`/employer/jobs/${jobId}/edit`}
                className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Edit Job Listing
              </Link>
            </>
          ) : (
            <Link
              href="/dashboard/employer"
              className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Go to Employer Dashboard
            </Link>
          )}
        </div>
      </div>
    );
  }

  // Signed in as Job Seeker -> Full Application Form
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h3 className="font-heading text-lg font-bold text-slate-900">
        Apply for this Position
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Applying as <strong className="text-slate-700">{user.fullName}</strong> (
        {user.email})
      </p>

      {errorMsg && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmitApplication} className="mt-5 space-y-4">
        {/* PDF CV Upload / Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Resume / CV (PDF only, max {MAX_CV_FILE_SIZE_LABEL}) *
          </label>

          {documents.length > 0 && (
            <div className="space-y-2 mb-3">
              {documents.map((doc) => (
                <label
                  key={doc.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                    selectedCvId === doc.id
                      ? "border-blue-600 bg-blue-50/50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="cvDocumentId"
                      value={doc.id}
                      checked={selectedCvId === doc.id}
                      onChange={() => setSelectedCvId(doc.id)}
                      className="text-blue-600 focus:ring-blue-600"
                    />
                    <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {doc.originalFileName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatFileSize(doc.fileSizeBytes)} &bull; Uploaded{" "}
                        {formatDate(doc.uploadedAt)}
                      </p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}

          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/40 transition-colors cursor-pointer">
            {uploadingCv ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                Uploading PDF securely...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 text-blue-600" />
                {documents.length > 0 ? "Upload a New PDF CV" : "Upload Your PDF CV"}
              </>
            )}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleCvUpload}
              disabled={uploadingCv}
              className="hidden"
            />
          </label>
        </div>

        {/* Cover Letter */}
        <div>
          <label
            htmlFor="coverLetter"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Cover Letter / Summary *
          </label>
          <textarea
            id="coverLetter"
            rows={4}
            required
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Briefly highlight your relevant experience and why you are a great fit for this role..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="yearsOfExperience"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Experience
            </label>
            <input
              id="yearsOfExperience"
              type="text"
              value={yearsOfExperience}
              onChange={(e) => setYearsOfExperience(e.target.value)}
              placeholder="e.g. 4 years"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="availability"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Availability
            </label>
            <select
              id="availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="Immediate">Immediate</option>
              <option value="2 weeks notice">2 weeks notice</option>
              <option value="1 month notice">1 month notice</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expectedSalary"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Expected Compensation
            </label>
            <input
              id="expectedSalary"
              type="text"
              value={expectedSalary}
              onChange={(e) => setExpectedSalary(e.target.value)}
              placeholder="e.g. ₦550,000 / month"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="portfolioUrl"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              LinkedIn / Portfolio URL
            </label>
            <input
              id="portfolioUrl"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || uploadingCv}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Application
            </>
          )}
        </button>
      </form>
    </div>
  );
}
