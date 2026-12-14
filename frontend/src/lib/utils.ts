import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ApplicationStatus, EmploymentType } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatRelativeDate(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "Recently";
  const diffMs = Date.now() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }
  return formatDate(d);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isDeadlinePassed(deadline: Date | string): boolean {
  const d = typeof deadline === "string" ? new Date(deadline) : deadline;
  return !Number.isNaN(d.getTime()) && d.getTime() < Date.now();
}

export function parseSkillTags(skills: string): string[] {
  return skills
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getApplicationStatusBadgeClass(status: ApplicationStatus | string): string {
  switch (status) {
    case "Pending":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Under Review":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Shortlisted":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Accepted":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Rejected":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

export function getEmploymentTypeBadgeClass(type: EmploymentType | string): string {
  switch (type) {
    case "Full-time":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Remote":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Part-time":
      return "bg-violet-50 text-violet-700 border-violet-200";
    case "Contract":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Internship":
      return "bg-teal-50 text-teal-700 border-teal-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}
