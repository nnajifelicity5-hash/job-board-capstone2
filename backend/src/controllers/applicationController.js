import crypto from "node:crypto";
import { query } from "../config/db.js";
import { isValidUuid } from "../utils/formatters.js";
import {
  createApplicationSchema,
  updateApplicationStatusSchema,
} from "../utils/validation.js";

export async function listApplications(req, res) {
  const jobIdFilter = (req.query.jobId || "").toString().trim();
  const statusFilter = (req.query.status || "").toString().trim();

  if (req.user.role === "job_seeker") {
    const whereClauses = ["a.applicant_id = ?"];
    const params = [req.user.id];

    if (statusFilter && statusFilter !== "All") {
      whereClauses.push("a.status = ?");
      params.push(statusFilter);
    }

    const rows = await query(
      `SELECT a.id, a.job_id, a.status, a.cover_letter, a.portfolio_url,
              a.expected_salary, a.years_of_experience, a.availability,
              a.applied_at, a.updated_at,
              d.id AS cv_document_id, d.original_file_name AS cv_file_name,
              d.file_size_bytes AS cv_file_size,
              j.title AS job_title, j.company_name, j.location AS job_location,
              j.employment_type, j.salary_range, j.status AS job_status,
              j.employer_id
       FROM applications a
       INNER JOIN job_listings j ON a.job_id = j.id
       INNER JOIN uploaded_documents d ON a.cv_document_id = d.id
       WHERE ${whereClauses.join(" AND ")}
       ORDER BY a.applied_at DESC`,
      params
    );

    const formatted = rows.map((r) => ({
      id: r.id,
      jobId: r.job_id,
      status: r.status,
      coverLetter: r.cover_letter,
      portfolioUrl: r.portfolio_url,
      expectedSalary: r.expected_salary,
      yearsOfExperience: r.years_of_experience,
      availability: r.availability,
      appliedAt: r.applied_at,
      updatedAt: r.updated_at,
      cvDocumentId: r.cv_document_id,
      cvFileName: r.cv_file_name,
      cvFileSize: Number(r.cv_file_size),
      jobTitle: r.job_title,
      companyName: r.company_name,
      jobLocation: r.job_location,
      employmentType: r.employment_type,
      salaryRange: r.salary_range,
      jobStatus: r.job_status,
      employerId: r.employer_id,
    }));

    return res.status(200).json({ applications: formatted });
  }

  // Employer role
  const employerProfiles = await query(
    "SELECT id FROM employer_profiles WHERE user_id = ? LIMIT 1",
    [req.user.id]
  );
  if (!employerProfiles[0]) {
    return res.status(200).json({ applications: [] });
  }

  const whereClauses = ["j.employer_id = ?"];
  const params = [employerProfiles[0].id];

  if (jobIdFilter && jobIdFilter !== "All") {
    if (!isValidUuid(jobIdFilter)) {
      return res.status(400).json({ error: "Invalid job filter." });
    }
    whereClauses.push("a.job_id = ?");
    params.push(jobIdFilter);
  }

  if (statusFilter && statusFilter !== "All") {
    whereClauses.push("a.status = ?");
    params.push(statusFilter);
  }

  const rows = await query(
    `SELECT a.id, a.job_id, a.applicant_id, a.status, a.cover_letter,
            a.portfolio_url, a.expected_salary, a.years_of_experience,
            a.availability, a.employer_notes, a.applied_at, a.updated_at,
            j.title AS job_title, j.location AS job_location, j.employment_type,
            d.id AS cv_document_id, d.original_file_name AS cv_file_name,
            d.file_size_bytes AS cv_file_size,
            u.full_name AS applicant_name, u.email AS applicant_email,
            u.phone AS applicant_phone, u.location AS applicant_location,
            u.headline AS applicant_headline, u.bio AS applicant_bio,
            u.skills AS applicant_skills, u.experience_summary AS applicant_experience,
            u.education_summary AS applicant_education
     FROM applications a
     INNER JOIN job_listings j ON a.job_id = j.id
     INNER JOIN users u ON a.applicant_id = u.id
     INNER JOIN uploaded_documents d ON a.cv_document_id = d.id
     WHERE ${whereClauses.join(" AND ")}
     ORDER BY a.applied_at DESC`,
    params
  );

  const formatted = rows.map((r) => ({
    id: r.id,
    jobId: r.job_id,
    applicantId: r.applicant_id,
    status: r.status,
    coverLetter: r.cover_letter,
    portfolioUrl: r.portfolio_url,
    expectedSalary: r.expected_salary,
    yearsOfExperience: r.years_of_experience,
    availability: r.availability,
    employerNotes: r.employer_notes,
    appliedAt: r.applied_at,
    updatedAt: r.updated_at,
    jobTitle: r.job_title,
    jobLocation: r.job_location,
    employmentType: r.employment_type,
    cvDocumentId: r.cv_document_id,
    cvFileName: r.cv_file_name,
    cvFileSize: Number(r.cv_file_size),
    applicantName: r.applicant_name,
    applicantEmail: r.applicant_email,
    applicantPhone: r.applicant_phone,
    applicantLocation: r.applicant_location,
    applicantHeadline: r.applicant_headline,
    applicantBio: r.applicant_bio,
    applicantSkills: r.applicant_skills,
    applicantExperience: r.applicant_experience,
    applicantEducation: r.applicant_education,
  }));

  return res.status(200).json({ applications: formatted });
}

export async function createApplication(req, res) {
  const parsed = createApplicationSchema.parse(req.body);

  const jobs = await query("SELECT * FROM job_listings WHERE id = ? LIMIT 1", [
    parsed.jobId,
  ]);
  const job = jobs[0];

  if (!job) {
    return res
      .status(404)
      .json({ error: "The selected job listing was not found." });
  }
  if (job.status !== "Open") {
    return res
      .status(400)
      .json({ error: "This vacancy is currently closed for applications." });
  }
  if (new Date(job.application_deadline).getTime() < Date.now()) {
    return res
      .status(400)
      .json({ error: "The application deadline for this vacancy has passed." });
  }

  const docs = await query(
    "SELECT id FROM uploaded_documents WHERE id = ? AND user_id = ? LIMIT 1",
    [parsed.cvDocumentId, req.user.id]
  );
  if (!docs[0]) {
    return res
      .status(400)
      .json({ error: "Selected CV document was not found in your account." });
  }

  const existing = await query(
    "SELECT id FROM applications WHERE job_id = ? AND applicant_id = ? LIMIT 1",
    [parsed.jobId, req.user.id]
  );
  if (existing.length > 0) {
    return res.status(409).json({
      error: "You have already submitted an application for this vacancy.",
    });
  }

  const appId = crypto.randomUUID();
  await query(
    `INSERT INTO applications (
      id, job_id, applicant_id, cv_document_id, cover_letter,
      portfolio_url, expected_salary, years_of_experience, availability,
      status, employer_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '')`,
    [
      appId,
      parsed.jobId,
      req.user.id,
      parsed.cvDocumentId,
      parsed.coverLetter,
      parsed.portfolioUrl,
      parsed.expectedSalary,
      parsed.yearsOfExperience,
      parsed.availability,
    ]
  );

  const [created] = await query(
    "SELECT * FROM applications WHERE id = ? LIMIT 1",
    [appId]
  );

  return res.status(201).json({
    application: {
      id: created.id,
      jobId: created.job_id,
      applicantId: created.applicant_id,
      cvDocumentId: created.cv_document_id,
      coverLetter: created.cover_letter,
      portfolioUrl: created.portfolio_url,
      expectedSalary: created.expected_salary,
      yearsOfExperience: created.years_of_experience,
      availability: created.availability,
      status: created.status,
      employerNotes: created.employer_notes,
      appliedAt: created.applied_at,
      updatedAt: created.updated_at,
    },
  });
}

export async function updateApplicationStatus(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid application ID." });
  }

  const parsed = updateApplicationStatusSchema.parse(req.body);
  const employerProfile = req.employerProfile;

  const existingRows = await query(
    `SELECT a.id, j.employer_id
     FROM applications a
     INNER JOIN job_listings j ON a.job_id = j.id
     WHERE a.id = ?
     LIMIT 1`,
    [id]
  );
  const existing = existingRows[0];

  if (!existing) {
    return res.status(404).json({ error: "Application not found." });
  }
  if (existing.employer_id !== employerProfile.id) {
    return res
      .status(403)
      .json({ error: "You do not have permission to update this application." });
  }

  if (typeof parsed.employerNotes === "string") {
    await query(
      `UPDATE applications
       SET status = ?, employer_notes = ?, updated_at = NOW()
       WHERE id = ?`,
      [parsed.status, parsed.employerNotes, id]
    );
  } else {
    await query(
      `UPDATE applications
       SET status = ?, updated_at = NOW()
       WHERE id = ?`,
      [parsed.status, id]
    );
  }

  const [updated] = await query(
    "SELECT * FROM applications WHERE id = ? LIMIT 1",
    [id]
  );

  return res.status(200).json({
    application: {
      id: updated.id,
      jobId: updated.job_id,
      applicantId: updated.applicant_id,
      status: updated.status,
      employerNotes: updated.employer_notes,
      appliedAt: updated.applied_at,
      updatedAt: updated.updated_at,
    },
  });
}
