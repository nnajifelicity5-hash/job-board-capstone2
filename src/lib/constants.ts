export const USER_ROLES = ["job_seeker", "employer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Remote",
  "Internship",
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const JOB_CATEGORIES = [
  "Software Engineering",
  "Product & Design",
  "Data & Analytics",
  "Marketing & Growth",
  "Finance & Operations",
  "Sales & Business",
  "Human Resources",
  "Customer Success",
] as const;
export type JobCategory = (typeof JOB_CATEGORIES)[number];

export const JOB_STATUSES = ["Open", "Closed"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const APPLICATION_STATUSES = [
  "Pending",
  "Under Review",
  "Shortlisted",
  "Accepted",
  "Rejected",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const COMPANY_SIZES = [
  "1-10 employees",
  "11-50 employees",
  "51-200 employees",
  "201-500 employees",
  "501-1,000 employees",
  "1,000+ employees",
] as const;

export const MAX_CV_FILE_SIZE_BYTES = 3.5 * 1024 * 1024; // 3.5 MB (safe under Vercel 4.5 MB payload limit)
export const MAX_CV_FILE_SIZE_LABEL = "3.5 MB";
