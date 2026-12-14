import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ExternalLink, Loader2, Save } from "lucide-react";
import { useAuth, type EmployerProfileSummary } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { apiFetch, setAuthToken } from "@/lib/api";
import { COMPANY_SIZES } from "@/lib/constants";

export function EmployerProfileClient({
  initialFullName,
  initialEmail,
  initialPhone,
  initialCompany,
}: {
  initialFullName: string;
  initialEmail: string;
  initialPhone: string;
  initialCompany: EmployerProfileSummary;
}) {
  const { refreshAuth } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [companyName, setCompanyName] = useState(initialCompany.companyName);
  const [industry, setIndustry] = useState(initialCompany.industry);
  const [companySize, setCompanySize] = useState(initialCompany.companySize);
  const [website, setWebsite] = useState(initialCompany.website);
  const [location, setLocation] = useState(initialCompany.location);
  const [foundedYear, setFoundedYear] = useState(
    initialCompany.foundedYear ? String(initialCompany.foundedYear) : ""
  );
  const [description, setDescription] = useState(initialCompany.description);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await apiFetch("/api/profile/employer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          companyName,
          industry,
          companySize,
          website,
          location,
          foundedYear: foundedYear.trim() === "" ? null : Number(foundedYear),
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save company profile.");
        return;
      }

      if (data.token) {
        setAuthToken(data.token);
      }
      await refreshAuth();
      showToast({
        type: "success",
        title: "Company profile updated",
        description: "Your company details and active listings are now synced.",
      });
    } catch {
      setError("Network error while saving company profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Company &amp; Recruiter Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visible to candidates browsing your job vacancies.
          </p>
        </div>
        <Link
          to={`/companies/${initialCompany.id}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start"
        >
          View Public Company Page
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Recruiter Name *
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
            Account Email
          </label>
          <input
            id="email"
            type="email"
            disabled
            value={initialEmail}
            className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
          />
        </div>
        <div>
          <label
            htmlFor="phone"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Contact Phone
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="companyName"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Company Name *
          </label>
          <input
            id="companyName"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="industry"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Industry *
          </label>
          <input
            id="industry"
            type="text"
            required
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="companySize"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Company Size *
          </label>
          <select
            id="companySize"
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {COMPANY_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Headquarters Location *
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

        <div>
          <label
            htmlFor="website"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Company Website
          </label>
          <input
            id="website"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://company.ng"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="foundedYear"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Founded Year
          </label>
          <input
            id="foundedYear"
            type="number"
            min={1800}
            max={2030}
            value={foundedYear}
            onChange={(e) => setFoundedYear(e.target.value)}
            placeholder="2020"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
        >
          About the Company *
        </label>
        <textarea
          id="description"
          rows={5}
          required
          minLength={20}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
            Saving Changes...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Company Profile
          </>
        )}
      </button>
    </form>
  );
}
