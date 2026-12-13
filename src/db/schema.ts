import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(), // 'job_seeker' | 'employer'
  phone: text("phone").default("").notNull(),
  location: text("location").default("").notNull(),
  headline: text("headline").default("").notNull(),
  bio: text("bio").default("").notNull(),
  skills: text("skills").default("").notNull(),
  experienceSummary: text("experience_summary").default("").notNull(),
  educationSummary: text("education_summary").default("").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const employerProfiles = pgTable("employer_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  companyName: text("company_name").notNull(),
  industry: text("industry").notNull(),
  companySize: text("company_size").default("11-50 employees").notNull(),
  website: text("website").default("").notNull(),
  location: text("location").notNull(),
  foundedYear: integer("founded_year"),
  description: text("description").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const jobListings = pgTable("job_listings", {
  id: uuid("id").defaultRandom().primaryKey(),
  employerId: uuid("employer_id")
    .notNull()
    .references(() => employerProfiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  companyName: text("company_name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  employmentType: text("employment_type").notNull(),
  salaryRange: text("salary_range").notNull(),
  qualifications: text("qualifications").notNull(),
  skillsRequired: text("skills_required").notNull(),
  applicationDeadline: timestamp("application_deadline", { withTimezone: true }).notNull(),
  status: text("status").default("Open").notNull(),
  datePosted: timestamp("date_posted", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const uploadedDocuments = pgTable("uploaded_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  originalFileName: text("original_file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  storageProvider: text("storage_provider").notNull(), // 'local' | 'database' | 'vercel_blob'
  storageKey: text("storage_key").notNull(),
  fileContentBase64: text("file_content_base64"),
  isDefaultCv: boolean("is_default_cv").default(false).notNull(),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).defaultNow().notNull(),
});

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobListings.id, { onDelete: "cascade" }),
    applicantId: uuid("applicant_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cvDocumentId: uuid("cv_document_id")
      .notNull()
      .references(() => uploadedDocuments.id, { onDelete: "restrict" }),
    coverLetter: text("cover_letter").notNull(),
    portfolioUrl: text("portfolio_url").default("").notNull(),
    expectedSalary: text("expected_salary").default("").notNull(),
    yearsOfExperience: text("years_of_experience").default("").notNull(),
    availability: text("availability").default("Immediate").notNull(),
    status: text("status").default("Pending").notNull(),
    employerNotes: text("employer_notes").default("").notNull(),
    appliedAt: timestamp("applied_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("applications_job_applicant_unique").on(table.jobId, table.applicantId),
  ]
);

export type UserRecord = typeof users.$inferSelect;
export type EmployerProfileRecord = typeof employerProfiles.$inferSelect;
export type JobListingRecord = typeof jobListings.$inferSelect;
export type UploadedDocumentRecord = typeof uploadedDocuments.$inferSelect;
export type ApplicationRecord = typeof applications.$inferSelect;
