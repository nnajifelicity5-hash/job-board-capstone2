import { query } from "../config/db.js";
import {
  isValidUuid,
  mapEmployerProfileRow,
  mapJobRow,
} from "../utils/formatters.js";

export async function getCompanyById(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid company ID." });
  }

  const companyRows = await query(
    "SELECT * FROM employer_profiles WHERE id = ? LIMIT 1",
    [id]
  );
  if (!companyRows[0]) {
    return res.status(404).json({ error: "Company profile not found." });
  }

  const jobRows = await query(
    `SELECT j.*, COUNT(a.id) AS applicant_count
     FROM job_listings j
     LEFT JOIN applications a ON j.id = a.job_id
     WHERE j.employer_id = ? AND j.status = 'Open'
     GROUP BY j.id
     ORDER BY j.date_posted DESC`,
    [id]
  );

  return res.status(200).json({
    company: mapEmployerProfileRow(companyRows[0]),
    jobs: jobRows.map(mapJobRow),
  });
}
