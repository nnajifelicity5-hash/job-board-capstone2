import { z } from "zod";
import {
  APPLICATION_STATUSES,
  COMPANY_SIZES,
  EMPLOYMENT_TYPES,
  JOB_CATEGORIES,
  JOB_STATUSES,
} from "./constants";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerJobSeekerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100),
  phone: z.string().trim().max(40).optional().default(""),
  location: z.string().trim().min(2, "Location is required.").max(120),
  headline: z.string().trim().min(3, "Professional headline is required.").max(160),
  skills: z.string().trim().max(500).optional().default(""),
});

export const registerEmployerSchema = z.object({
  fullName: z.string().trim().min(2, "Contact name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid work email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100),
  phone: z.string().trim().max(40).optional().default(""),
  companyName: z.string().trim().min(2, "Company name must be at least 2 characters.").max(120),
  industry: z.string().trim().min(2, "Industry is required.").max(100),
  companySize: z.enum(COMPANY_SIZES).default("11-50 employees"),
  website: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Website must start with http:// or https://"
    )
    .optional()
    .default(""),
  companyLocation: z.string().trim().min(2, "Company headquarters location is required.").max(120),
  companyDescription: z
    .string()
    .trim()
    .min(20, "Please provide a company description of at least 20 characters.")
    .max(2000),
});

export const updateJobSeekerProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  phone: z.string().trim().max(40).optional().default(""),
  location: z.string().trim().min(2, "Location is required.").max(120),
  headline: z.string().trim().min(3, "Headline is required.").max(160),
  bio: z.string().trim().max(2000).optional().default(""),
  skills: z.string().trim().max(600).optional().default(""),
  experienceSummary: z.string().trim().max(3000).optional().default(""),
  educationSummary: z.string().trim().max(1500).optional().default(""),
});

export const updateEmployerProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Contact name is required.").max(100),
  phone: z.string().trim().max(40).optional().default(""),
  companyName: z.string().trim().min(2, "Company name is required.").max(120),
  industry: z.string().trim().min(2, "Industry is required.").max(100),
  companySize: z.enum(COMPANY_SIZES),
  website: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Website must start with http:// or https://"
    )
    .optional()
    .default(""),
  location: z.string().trim().min(2, "Location is required.").max(120),
  foundedYear: z
    .union([z.coerce.number().int().min(1800).max(2030), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
  description: z
    .string()
    .trim()
    .min(20, "Company description must be at least 20 characters.")
    .max(3000),
});

export const jobListingSchema = z.object({
  title: z.string().trim().min(3, "Job title must be at least 3 characters.").max(150),
  category: z.enum(JOB_CATEGORIES),
  location: z.string().trim().min(2, "Job location is required.").max(120),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  salaryRange: z.string().trim().min(2, "Salary range is required.").max(100),
  description: z
    .string()
    .trim()
    .min(30, "Job description must be at least 30 characters.")
    .max(6000),
  qualifications: z
    .string()
    .trim()
    .min(10, "Required qualifications must be at least 10 characters.")
    .max(3000),
  skillsRequired: z
    .string()
    .trim()
    .min(2, "Please list at least one required skill.")
    .max(600),
  applicationDeadline: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), "Please provide a valid deadline date."),
  status: z.enum(JOB_STATUSES).optional().default("Open"),
});

export const createApplicationSchema = z.object({
  jobId: z.string().uuid("Invalid job identifier."),
  cvDocumentId: z.string().uuid("Please upload or select a valid PDF CV."),
  coverLetter: z
    .string()
    .trim()
    .min(20, "Cover letter must be at least 20 characters.")
    .max(4000),
  portfolioUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Portfolio / LinkedIn URL must start with http:// or https://"
    )
    .optional()
    .default(""),
  expectedSalary: z.string().trim().max(80).optional().default(""),
  yearsOfExperience: z.string().trim().max(60).optional().default(""),
  availability: z.string().trim().max(80).optional().default("Immediate"),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
  employerNotes: z.string().trim().max(2000).optional(),
});
