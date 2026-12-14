import React, { useState } from "react";
import {
  AlertCircle,
  Download,
  FileText,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { useAuth, type AuthUser, type UploadedDocSummary } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { apiFetch, openProtectedDocument, setAuthToken } from "@/lib/api";
import { MAX_CV_FILE_SIZE_BYTES, MAX_CV_FILE_SIZE_LABEL } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";

export function JobSeekerProfileClient({
  initialUser,
  initialDocuments,
}: {
  initialUser: AuthUser;
  initialDocuments: UploadedDocSummary[];
}) {
  const { refreshAuth } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phone, setPhone] = useState(initialUser.phone);
  const [location, setLocation] = useState(initialUser.location);
  const [headline, setHeadline] = useState(initialUser.headline);
  const [bio, setBio] = useState(initialUser.bio);
  const [skills, setSkills] = useState(initialUser.skills);
  const [experienceSummary, setExperienceSummary] = useState(
    initialUser.experienceSummary
  );
  const [educationSummary, setEducationSummary] = useState(
    initialUser.educationSummary
  );

  const [documents, setDocuments] = useState<UploadedDocSummary[]>(initialDocuments);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await apiFetch("/api/profile/job-seeker", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          location,
          headline,
          bio,
          skills,
          experienceSummary,
          educationSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update profile.");
        return;
      }

      if (data.token) {
        setAuthToken(data.token);
      }
      await refreshAuth();
      showToast({
        type: "success",
        title: "Profile saved",
        description: "Your candidate profile has been updated.",
      });
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadCv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files (.pdf) are accepted.");
      return;
    }
    if (file.size > MAX_CV_FILE_SIZE_BYTES) {
      setError(`CV file size must be under ${MAX_CV_FILE_SIZE_LABEL}.`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("isDefaultCv", "true");

      const res = await apiFetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to upload CV.");
        return;
      }

      const docsRes = await apiFetch("/api/documents", { cache: "no-store" });
      if (docsRes.ok) {
        const docsData = await docsRes.json();
        setDocuments(docsData.documents ?? []);
      }
      await refreshAuth();

      showToast({
        type: "success",
        title: "CV uploaded",
        description: `${data.document.originalFileName} is now your default CV.`,
      });
    } catch {
      setError("Network error while uploading CV.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleOpenCv = async (docId: string, fileName: string) => {
    try {
      await openProtectedDocument(docId, { download: false, fileName });
    } catch (err) {
      showToast({
        type: "error",
        title: "Cannot open CV",
        description: err instanceof Error ? err.message : "Failed to load PDF.",
      });
    }
  };

  const handleDeleteCv = async (docId: string) => {
    setError("");
    const res = await apiFetch(`/api/documents/${docId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      showToast({
        type: "error",
        title: "Cannot delete CV",
        description: data.error || "Unable to delete document.",
      });
      return;
    }
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    await refreshAuth();
    showToast({ type: "success", title: "CV removed" });
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSaveProfile}
        className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
      >
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Candidate Details
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Employers view this information when you apply to their vacancies.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="fullName"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Full Name *
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              disabled
              value={initialUser.email}
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Location *
            </label>
            <input
              id="location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="headline"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Professional Headline *
          </label>
          <input
            id="headline"
            type="text"
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="skills"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Skills (comma-separated)
          </label>
          <input
            id="skills"
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="TypeScript, React, MySQL, Product Design"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="bio"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Professional Bio
          </label>
          <textarea
            id="bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Summarize your career focus and strengths..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="experienceSummary"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Work Experience Summary
          </label>
          <textarea
            id="experienceSummary"
            rows={4}
            value={experienceSummary}
            onChange={(e) => setExperienceSummary(e.target.value)}
            placeholder="List your recent roles, achievements, and impact..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="educationSummary"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Education &amp; Certifications
          </label>
          <textarea
            id="educationSummary"
            rows={2}
            value={educationSummary}
            onChange={(e) => setEducationSummary(e.target.value)}
            placeholder="Degrees, universities, and relevant certifications..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Profile...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Profile Changes
            </>
          )}
        </button>
      </form>

      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-heading text-lg font-bold text-slate-900">
            Uploaded PDF CVs
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Upload PDF resumes (max {MAX_CV_FILE_SIZE_LABEL}). Stored privately for
            employers you apply to.
          </p>

          <label className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 px-4 py-3.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading PDF...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload New PDF CV
              </>
            )}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleUploadCv}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <div className="mt-5 space-y-3">
            {documents.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                No PDF CVs uploaded yet.
              </p>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {doc.originalFileName}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatFileSize(doc.fileSizeBytes)} &bull;{" "}
                          {formatDate(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    {doc.isDefaultCv && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 shrink-0">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenCv(doc.id, doc.originalFileName)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Preview / Download
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCv(doc.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
