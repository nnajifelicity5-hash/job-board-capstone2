import { query } from "../config/db.js";
import { signJwtToken } from "../middleware/auth.js";
import { mapEmployerProfileRow, mapUserRow } from "../utils/formatters.js";
import {
  updateEmployerProfileSchema,
  updateJobSeekerProfileSchema,
} from "../utils/validation.js";

export async function updateJobSeekerProfile(req, res) {
  const parsed = updateJobSeekerProfileSchema.parse(req.body);

  await query(
    `UPDATE users
     SET full_name = ?, phone = ?, location = ?, headline = ?, bio = ?,
         skills = ?, experience_summary = ?, education_summary = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      parsed.fullName,
      parsed.phone,
      parsed.location,
      parsed.headline,
      parsed.bio,
      parsed.skills,
      parsed.experienceSummary,
      parsed.educationSummary,
      req.user.id,
    ]
  );

  const [updatedRow] = await query(
    `SELECT id, email, full_name, role, phone, location, headline, bio,
            skills, experience_summary, education_summary, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [req.user.id]
  );

  const updated = mapUserRow(updatedRow);
  const token = signJwtToken(updated);

  return res.status(200).json({ user: updated, token });
}

export async function updateEmployerProfile(req, res) {
  const parsed = updateEmployerProfileSchema.parse(req.body);
  const employerProfile = req.employerProfile;

  await query(
    `UPDATE users
     SET full_name = ?, phone = ?, location = ?, updated_at = NOW()
     WHERE id = ?`,
    [parsed.fullName, parsed.phone, parsed.location, req.user.id]
  );

  await query(
    `UPDATE employer_profiles
     SET company_name = ?, industry = ?, company_size = ?, website = ?,
         location = ?, founded_year = ?, description = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      parsed.companyName,
      parsed.industry,
      parsed.companySize,
      parsed.website,
      parsed.location,
      parsed.foundedYear,
      parsed.description,
      employerProfile.id,
    ]
  );

  if (parsed.companyName !== employerProfile.companyName) {
    await query(
      `UPDATE job_listings SET company_name = ?, updated_at = NOW()
       WHERE employer_id = ?`,
      [parsed.companyName, employerProfile.id]
    );
  }

  const [userRow] = await query(
    `SELECT id, email, full_name, role, phone, location, headline, bio,
            skills, experience_summary, education_summary, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [req.user.id]
  );
  const [profileRow] = await query(
    "SELECT * FROM employer_profiles WHERE id = ? LIMIT 1",
    [employerProfile.id]
  );

  const updatedUser = mapUserRow(userRow);
  const token = signJwtToken(updatedUser);

  return res.status(200).json({
    user: updatedUser,
    employerProfile: mapEmployerProfileRow(profileRow),
    token,
  });
}
