import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, Save, Send } from "lucide-react";
import { useToast } from "./ToastProvider";
import { apiFetch } from "@/lib/api";
import { EMPLOYMENT_TYPES, JOB_CATEGORIES, JOB_STATUSES } from "@/lib/constants";

export interface JobFormInitialData {
  id?: string;
  title: string;
  category: string;
  location: string;
  employmentType: string;
  salaryRange: string;
  description: string;
  qualifications: string;
  skillsRequired: string;
  applicationDeadline: string;
  status: string;
}

export function JobFormClient({
  mode,
  companyName,
  initialData,
}: {
  mode: "create" | "edit";
  companyName: string;
  initialData?: JobFormInitialData;
}) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const defaultDeadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [category, setCategory] = useState<string>(
    initialData?.category ?? JOB_CATEGORIES[0]
  );
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [employmentType, setEmploymentType] = useState<string>(
    initialData?.employmentType ?? EMPLOYMENT_TYPES[0]
  );
  const [salaryRange, setSalaryRange] = useState(initialData?.salaryRange ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [qualifications, setQualifications] = useState(
    initialData?.qualifications ?? ""
  );
  const [skillsRequired, setSkillsRequired] = useState(
    initialData?.skillsRequired ?? ""
  );
  const [applicationDeadline, setApplicationDeadline] = useState(
    initialData?.applicationDeadline ?? defaultDeadline
  );
  const [status, setStatus] = useState<string>(initialData?.status ?? "Open");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint =
        mode === "edit" && initialData?.id
          ? `/api/jobs/${initialData.id}`
          : "/api/jobs";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await apiFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          location,
          employmentType,
          salaryRange,
          description,
          qualifications,
          skillsRequired,
          applicationDeadline: new Date(`${applicationDeadline}T23:59:59Z`).toISOString(),
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save job listing.");
        return;
      }

      showToast({
        type: "success",
        title: mode === "edit" ? "Job listing updated" : "Job listing published!",
        description: `${title} at ${companyName} is now ${status}.`,
      });
      navigate("/employer/jobs");
    } catch {
      setError("Network error while saving job listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
    >
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="title"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Job Title *
          </label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Full-Stack Engineer"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
        </div>

        <div>
          <label
            htmlFor="companyNameReadonly"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Company Name
          </label>
          <input
            id="companyNameReadonly"
            type="text"
            disabled
            value={companyName}
            className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Job Category *
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {JOB_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Job Location *
          </label>
          <input
            id="location"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Victoria Island, Lagos or Remote"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="employmentType"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Employment Type *
          </label>
          <select
            id="employmentType"
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="salaryRange"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Salary Range *
          </label>
          <input
            id="salaryRange"
            type="text"
            required
            value={salaryRange}
            onChange={(e) => setSalaryRange(e.target.value)}
            placeholder="e.g. ₦450,000 - ₦650,000 / month"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="applicationDeadline"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Application Deadline *
            </label>
            <input
              id="applicationDeadline"
              type="date"
              required
              value={applicationDeadline}
              onChange={(e) => setApplicationDeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              Listing Status *
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              {JOB_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="skillsRequired"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
        >
          Required Skills (comma-separated) *
        </label>
        <input
          id="skillsRequired"
          type="text"
          required
          value={skillsRequired}
          onChange={(e) => setSkillsRequired(e.target.value)}
          placeholder="TypeScript, React, Node.js, MySQL, REST APIs"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
        >
          Job Description (min 30 characters) *
        </label>
        <textarea
          id="description"
          rows={5}
          required
          minLength={30}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe day-to-day responsibilities, team structure, and mission impact..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="qualifications"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
        >
          Required Qualifications *
        </label>
        <textarea
          id="qualifications"
          rows={3}
          required
          minLength={10}
          value={qualifications}
          onChange={(e) => setQualifications(e.target.value)}
          placeholder="Minimum years of experience, education, or domain expertise required..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {mode === "edit" ? "Saving Changes..." : "Publishing Job..."}
            </>
          ) : mode === "edit" ? (
            <>
              <Save className="h-4 w-4" />
              Save Job Changes
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Publish Job Listing
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => navigate("/employer/jobs")}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
