import crypto from "node:crypto";
import { query } from "../config/db.js";
import {
  isValidUuid,
  mapEmployerProfileRow,
  mapJobRow,
  toMysqlDatetime,
} from "../utils/formatters.js";
import { jobListingSchema } from "../utils/validation.js";

export async function getHomeOverview(_req, res) {
  const [openCountRow] = await query(
    "SELECT COUNT(*) AS cnt FROM job_listings WHERE status = 'Open'"
  );
  const [compCountRow] = await query(
    "SELECT COUNT(*) AS cnt FROM employer_profiles"
  );

  const featuredJobRows = await query(
    `SELECT j.*, COUNT(a.id) AS applicant_count
     FROM job_listings j
     LEFT JOIN applications a ON j.id = a.job_id
     WHERE j.status = 'Open'
     GROUP BY j.id
     ORDER BY j.date_posted DESC
     LIMIT 6`
  );

  const companyRows = await query(
    `SELECT e.id, e.company_name, e.industry, e.location, e.company_size,
            COUNT(j.id) AS open_count
     FROM employer_profiles e
     LEFT JOIN job_listings j ON j.employer_id = e.id AND j.status = 'Open'
     GROUP BY e.id
     LIMIT 3`
  );

  return res.status(200).json({
    openJobsCount: Number(openCountRow?.cnt ?? 0),
    companiesCount: Number(compCountRow?.cnt ?? 0),
    featuredJobs: featuredJobRows.map(mapJobRow),
    companies: companyRows.map((c) => ({
      id: c.id,
      companyName: c.company_name,
      industry: c.industry,
      location: c.location,
      companySize: c.company_size,
      openCount: Number(c.open_count ?? 0),
    })),
  });
}

export async function listJobs(req, res) {
  const q = (req.query.q || "").toString().trim();
  const location = (req.query.location || "").toString().trim();
  const employmentType = (req.query.employmentType || "").toString().trim();
  const category = (req.query.category || "").toString().trim();
  const statusParam = (req.query.status || "").toString().trim();
  const employerId = (req.query.employerId || "").toString().trim();
  const mine = req.query.mine === "true";

  const whereClauses = [];
  const params = [];

  if (mine) {
    if (!req.user || req.user.role !== "employer") {
      return res.status(401).json({ error: "Employer authentication required." });
    }
    const profiles = await query(
      "SELECT id FROM employer_profiles WHERE user_id = ? LIMIT 1",
      [req.user.id]
    );
    if (!profiles[0]) {
      return res.status(200).json({ jobs: [] });
    }
    whereClauses.push("j.employer_id = ?");
    params.push(profiles[0].id);
  } else if (employerId) {
    if (!isValidUuid(employerId)) {
      return res.status(400).json({ error: "Invalid employer filter." });
    }
    whereClauses.push("j.employer_id = ?");
    params.push(employerId);
  }

  if (statusParam === "all") {
    // no status filter
  } else if (statusParam === "Open" || statusParam === "Closed") {
    whereClauses.push("j.status = ?");
    params.push(statusParam);
  } else if (!mine) {
    whereClauses.push("j.status = 'Open'");
  }

  if (q) {
    const pattern = `%${q.toLowerCase()}%`;
    whereClauses.push(
      `(LOWER(j.title) LIKE ? OR LOWER(j.company_name) LIKE ? OR LOWER(j.description) LIKE ? OR LOWER(j.skills_required) LIKE ? OR LOWER(j.category) LIKE ?)`
    );
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  if (location && location !== "All") {
    whereClauses.push("LOWER(j.location) LIKE ?");
    params.push(`%${location.toLowerCase()}%`);
  }

  if (employmentType && employmentType !== "All") {
    whereClauses.push("j.employment_type = ?");
    params.push(employmentType);
  }

  if (category && category !== "All") {
    whereClauses.push("j.category = ?");
    params.push(category);
  }

  const whereSql =
    whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const rows = await query(
    `SELECT j.*, e.industry AS company_industry, e.company_size AS company_size,
            COUNT(a.id) AS applicant_count
     FROM job_listings j
     INNER JOIN employer_profiles e ON j.employer_id = e.id
     LEFT JOIN applications a ON j.id = a.job_id
     ${whereSql}
     GROUP BY j.id, e.industry, e.company_size
     ORDER BY j.date_posted DESC`,
    params
  );

  return res.status(200).json({ jobs: rows.map(mapJobRow) });
}

export async function getJobById(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid job listing ID." });
  }

  const rows = await query(
    `SELECT j.*,
            e.id AS comp_id, e.user_id AS comp_user_id, e.company_name AS comp_name,
            e.industry AS comp_industry, e.company_size AS comp_size,
            e.website AS comp_website, e.location AS comp_location,
            e.founded_year AS comp_founded_year, e.description AS comp_description,
            COUNT(a.id) AS applicant_count
     FROM job_listings j
     INNER JOIN employer_profiles e ON j.employer_id = e.id
     LEFT JOIN applications a ON j.id = a.job_id
     WHERE j.id = ?
     GROUP BY j.id, e.id
     LIMIT 1`,
    [id]
  );

  const row = rows[0];
  if (!row) {
    return res.status(404).json({ error: "Job listing not found." });
  }

  let existingApplication = null;
  if (req.user && req.user.role === "job_seeker") {
    const appRows = await query(
      `SELECT id, status, applied_at
       FROM applications
       WHERE job_id = ? AND applicant_id = ?
       LIMIT 1`,
      [id, req.user.id]
    );
    if (appRows[0]) {
      existingApplication = {
        id: appRows[0].id,
        status: appRows[0].status,
        appliedAt: appRows[0].applied_at,
      };
    }
  }

  return res.status(200).json({
    job: {
      ...mapJobRow(row),
      company: mapEmployerProfileRow({
        id: row.comp_id,
        user_id: row.comp_user_id,
        company_name: row.comp_name,
        industry: row.comp_industry,
        company_size: row.comp_size,
        website: row.comp_website,
        location: row.comp_location,
        founded_year: row.comp_founded_year,
        description: row.comp_description,
      }),
    },
    existingApplication,
  });
}

export async function createJob(req, res) {
  const parsed = jobListingSchema.parse(req.body);
  const employerProfile = req.employerProfile;

  const deadlineDate = new Date(parsed.applicationDeadline);
  if (Number.isNaN(deadlineDate.getTime())) {
    return res.status(400).json({ error: "Invalid application deadline date." });
  }

  const jobId = crypto.randomUUID();

  await query(
    `INSERT INTO job_listings (
      id, employer_id, title, company_name, category, description, location,
      employment_type, salary_range, qualifications, skills_required,
      application_deadline, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      jobId,
      employerProfile.id,
      parsed.title,
      employerProfile.companyName,
      parsed.category,
      parsed.description,
      parsed.location,
      parsed.employmentType,
      parsed.salaryRange,
      parsed.qualifications,
      parsed.skillsRequired,
      toMysqlDatetime(deadlineDate),
      parsed.status,
    ]
  );

  const [createdRow] = await query(
    "SELECT * FROM job_listings WHERE id = ? LIMIT 1",
    [jobId]
  );

  return res.status(201).json({ job: mapJobRow(createdRow) });
}

export async function updateJob(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid job listing ID." });
  }

  const employerProfile = req.employerProfile;
  const existingRows = await query(
    "SELECT * FROM job_listings WHERE id = ? LIMIT 1",
    [id]
  );
  const existing = existingRows[0];

  if (!existing) {
    return res.status(404).json({ error: "Job listing not found." });
  }
  if (existing.employer_id !== employerProfile.id) {
    return res
      .status(403)
      .json({ error: "You do not have permission to edit this job listing." });
  }

  const parsed = jobListingSchema.parse(req.body);
  const deadlineDate = new Date(parsed.applicationDeadline);

  await query(
    `UPDATE job_listings
     SET title = ?, company_name = ?, category = ?, description = ?,
         location = ?, employment_type = ?, salary_range = ?, qualifications = ?,
         skills_required = ?, application_deadline = ?, status = ?, updated_at = NOW()
     WHERE id = ? AND employer_id = ?`,
    [
      parsed.title,
      employerProfile.companyName,
      parsed.category,
      parsed.description,
      parsed.location,
      parsed.employmentType,
      parsed.salaryRange,
      parsed.qualifications,
      parsed.skillsRequired,
      toMysqlDatetime(deadlineDate),
      parsed.status,
      id,
      employerProfile.id,
    ]
  );

  const [updatedRow] = await query(
    "SELECT * FROM job_listings WHERE id = ? LIMIT 1",
    [id]
  );

  return res.status(200).json({ job: mapJobRow(updatedRow) });
}

export async function deleteJob(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid job listing ID." });
  }

  const employerProfile = req.employerProfile;
  const existingRows = await query(
    "SELECT id, employer_id FROM job_listings WHERE id = ? LIMIT 1",
    [id]
  );
  const existing = existingRows[0];

  if (!existing) {
    return res.status(404).json({ error: "Job listing not found." });
  }
  if (existing.employer_id !== employerProfile.id) {
    return res
      .status(403)
      .json({ error: "You do not have permission to delete this job listing." });
  }

  await query("DELETE FROM job_listings WHERE id = ? AND employer_id = ?", [
    id,
    employerProfile.id,
  ]);

  return res.status(200).json({ success: true });
}
