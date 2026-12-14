import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { query } from "../config/db.js";
import { signJwtToken } from "../middleware/auth.js";
import {
  mapDocumentRow,
  mapEmployerProfileRow,
  mapUserRow,
} from "../utils/formatters.js";
import {
  loginSchema,
  registerEmployerSchema,
  registerJobSeekerSchema,
} from "../utils/validation.js";

export async function registerJobSeeker(req, res) {
  const parsed = registerJobSeekerSchema.parse(req.body);
  const normalizedEmail = parsed.email.toLowerCase();

  const existing = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [
    normalizedEmail,
  ]);
  if (existing.length > 0) {
    return res
      .status(409)
      .json({ error: "An account with this email address already exists." });
  }

  const passwordHash = await bcrypt.hash(parsed.password, 10);
  const userId = crypto.randomUUID();

  await query(
    `INSERT INTO users (
      id, email, password_hash, full_name, role, phone, location,
      headline, bio, skills, experience_summary, education_summary
    ) VALUES (?, ?, ?, ?, 'job_seeker', ?, ?, ?, '', ?, '', '')`,
    [
      userId,
      normalizedEmail,
      passwordHash,
      parsed.fullName,
      parsed.phone,
      parsed.location,
      parsed.headline,
      parsed.skills,
    ]
  );

  const [createdRow] = await query(
    `SELECT id, email, full_name, role, phone, location, headline, bio,
            skills, experience_summary, education_summary, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );

  const user = mapUserRow(createdRow);
  const token = signJwtToken(user);

  return res.status(201).json({
    token,
    user,
    redirectTo: "/dashboard/job-seeker",
  });
}

export async function registerEmployer(req, res) {
  const parsed = registerEmployerSchema.parse(req.body);
  const normalizedEmail = parsed.email.toLowerCase();

  const existing = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [
    normalizedEmail,
  ]);
  if (existing.length > 0) {
    return res
      .status(409)
      .json({ error: "An account with this email address already exists." });
  }

  const passwordHash = await bcrypt.hash(parsed.password, 10);
  const userId = crypto.randomUUID();
  const profileId = crypto.randomUUID();

  await query(
    `INSERT INTO users (
      id, email, password_hash, full_name, role, phone, location,
      headline, bio, skills, experience_summary, education_summary
    ) VALUES (?, ?, ?, ?, 'employer', ?, ?, ?, '', '', '', '')`,
    [
      userId,
      normalizedEmail,
      passwordHash,
      parsed.fullName,
      parsed.phone,
      parsed.companyLocation,
      `Recruiter at ${parsed.companyName}`,
    ]
  );

  await query(
    `INSERT INTO employer_profiles (
      id, user_id, company_name, industry, company_size, website, location, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      profileId,
      userId,
      parsed.companyName,
      parsed.industry,
      parsed.companySize,
      parsed.website,
      parsed.companyLocation,
      parsed.companyDescription,
    ]
  );

  const [userRow] = await query(
    `SELECT id, email, full_name, role, phone, location, headline, bio,
            skills, experience_summary, education_summary, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );
  const [companyRow] = await query(
    "SELECT * FROM employer_profiles WHERE id = ? LIMIT 1",
    [profileId]
  );

  const user = mapUserRow(userRow);
  const employerProfile = mapEmployerProfileRow(companyRow);
  const token = signJwtToken(user);

  return res.status(201).json({
    token,
    user,
    employerProfile,
    redirectTo: "/dashboard/employer",
  });
}

export async function login(req, res) {
  const parsed = loginSchema.parse(req.body);
  const normalizedEmail = parsed.email.toLowerCase();

  const rows = await query("SELECT * FROM users WHERE email = ? LIMIT 1", [
    normalizedEmail,
  ]);
  const userRow = rows[0];
  if (!userRow) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const matches = await bcrypt.compare(parsed.password, userRow.password_hash);
  if (!matches) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const user = mapUserRow(userRow);
  const token = signJwtToken(user);

  let employerProfile = null;
  if (user.role === "employer") {
    const compRows = await query(
      "SELECT * FROM employer_profiles WHERE user_id = ? LIMIT 1",
      [user.id]
    );
    employerProfile = mapEmployerProfileRow(compRows[0]);
  }

  return res.status(200).json({
    token,
    user,
    employerProfile,
    redirectTo:
      user.role === "employer" ? "/dashboard/employer" : "/dashboard/job-seeker",
  });
}

export async function logout(_req, res) {
  return res.status(200).json({ success: true });
}

export async function me(req, res) {
  if (!req.user) {
    return res.status(200).json({ user: null });
  }

  if (req.user.role === "employer") {
    const rows = await query(
      "SELECT * FROM employer_profiles WHERE user_id = ? LIMIT 1",
      [req.user.id]
    );
    return res.status(200).json({
      user: req.user,
      employerProfile: mapEmployerProfileRow(rows[0]) ?? null,
    });
  }

  const docs = await query(
    `SELECT id, original_file_name, mime_type, file_size_bytes,
            storage_provider, is_default_cv, uploaded_at
     FROM uploaded_documents
     WHERE user_id = ?
     ORDER BY uploaded_at DESC`,
    [req.user.id]
  );

  return res.status(200).json({
    user: req.user,
    documents: docs.map(mapDocumentRow),
  });
}
