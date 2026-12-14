const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export function toMysqlDatetime(dateInput) {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return d.toISOString().slice(0, 19).replace("T", " ");
}

export function mapUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    phone: row.phone,
    location: row.location,
    headline: row.headline,
    bio: row.bio,
    skills: row.skills,
    experienceSummary: row.experience_summary,
    educationSummary: row.education_summary,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapEmployerProfileRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    companyName: row.company_name,
    industry: row.industry,
    companySize: row.company_size,
    website: row.website,
    location: row.location,
    foundedYear: row.founded_year ?? null,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapJobRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    employerId: row.employer_id,
    title: row.title,
    companyName: row.company_name,
    category: row.category,
    description: row.description,
    location: row.location,
    employmentType: row.employment_type,
    salaryRange: row.salary_range,
    qualifications: row.qualifications,
    skillsRequired: row.skills_required,
    applicationDeadline: row.application_deadline,
    status: row.status,
    datePosted: row.date_posted,
    updatedAt: row.updated_at,
    ...(row.company_industry !== undefined ? { companyIndustry: row.company_industry } : {}),
    ...(row.company_size !== undefined ? { companySize: row.company_size } : {}),
    ...(row.applicant_count !== undefined ? { applicantCount: Number(row.applicant_count) } : {}),
  };
}

export function mapDocumentRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    originalFileName: row.original_file_name,
    mimeType: row.mime_type,
    fileSizeBytes: Number(row.file_size_bytes),
    storageProvider: row.storage_provider,
    isDefaultCv: Boolean(row.is_default_cv),
    uploadedAt: row.uploaded_at,
  };
}
