"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Loader2, MapPin, RotateCcw, Search } from "lucide-react";
import { EMPLOYMENT_TYPES, JOB_CATEGORIES } from "@/lib/constants";
import { JobCard, type JobCardData } from "./JobCard";

export function BrowseJobsClient({ initialJobs }: { initialJobs: JobCardData[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [employmentType, setEmploymentType] = useState(
    searchParams.get("employmentType") ?? "All"
  );
  const [category, setCategory] = useState(searchParams.get("category") ?? "All");
  const [jobs, setJobs] = useState<JobCardData[]>(initialJobs);
  const [loading, setLoading] = useState(false);

  const fetchFilteredJobs = useCallback(
    async (paramsObj: {
      q: string;
      location: string;
      employmentType: string;
      category: string;
    }) => {
      setLoading(true);
      try {
        const qs = new URLSearchParams();
        if (paramsObj.q.trim()) qs.set("q", paramsObj.q.trim());
        if (paramsObj.location.trim()) qs.set("location", paramsObj.location.trim());
        if (paramsObj.employmentType && paramsObj.employmentType !== "All") {
          qs.set("employmentType", paramsObj.employmentType);
        }
        if (paramsObj.category && paramsObj.category !== "All") {
          qs.set("category", paramsObj.category);
        }

        const queryString = qs.toString();
        const res = await fetch(`/api/jobs${queryString ? `?${queryString}` : ""}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setJobs(data.jobs ?? []);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Sync when URL query params change (e.g., coming from home page category/search)
  useEffect(() => {
    const urlQ = searchParams.get("q") ?? "";
    const urlLoc = searchParams.get("location") ?? "";
    const urlType = searchParams.get("employmentType") ?? "All";
    const urlCat = searchParams.get("category") ?? "All";
    setQ(urlQ);
    setLocation(urlLoc);
    setEmploymentType(urlType);
    setCategory(urlCat);

    if (urlQ || urlLoc || urlType !== "All" || urlCat !== "All") {
      fetchFilteredJobs({
        q: urlQ,
        location: urlLoc,
        employmentType: urlType,
        category: urlCat,
      });
    } else {
      setJobs(initialJobs);
    }
  }, [searchParams, fetchFilteredJobs, initialJobs]);

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const qs = new URLSearchParams();
    if (q.trim()) qs.set("q", q.trim());
    if (location.trim()) qs.set("location", location.trim());
    if (employmentType !== "All") qs.set("employmentType", employmentType);
    if (category !== "All") qs.set("category", category);
    const queryString = qs.toString();
    router.push(queryString ? `/jobs?${queryString}` : "/jobs");
  };

  const resetFilters = () => {
    setQ("");
    setLocation("");
    setEmploymentType("All");
    setCategory("All");
    router.push("/jobs");
  };

  const hasActiveFilters =
    q.trim() !== "" ||
    location.trim() !== "" ||
    employmentType !== "All" ||
    category !== "All";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Browse Open Positions
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Search verified opportunities by role, company, location, employment type, or
          category.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <form
        onSubmit={applyFilters}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="search-q"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Keywords or Company
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-q"
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="e.g. Engineer, React, NairaFlow"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="search-location"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Location
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Lagos, Abuja, Port Harcourt, or Remote"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="filter-type"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Employment Type
            </label>
            <select
              id="filter-type"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="All">All Employment Types</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="All">All Categories</option>
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Filter className="h-4 w-4 text-slate-400" />
            {loading ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                Updating results...
              </span>
            ) : (
              <span>
                Showing <strong className="text-slate-900">{jobs.length}</strong>{" "}
                {jobs.length === 1 ? "vacancy" : "vacancies"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Filters
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
              Apply Filters
            </button>
          </div>
        </div>
      </form>

      {/* Results Grid */}
      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-4 font-heading text-lg font-bold text-slate-900">
            No matching vacancies found
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Try broadening your search keywords, changing the location, or clearing active
            filters to view all open positions.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Reset Search &amp; Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
