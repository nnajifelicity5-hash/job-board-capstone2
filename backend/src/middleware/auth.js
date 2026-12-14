import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../config/db.js";
import { mapEmployerProfileRow, mapUserRow } from "../utils/formatters.js";

const SESSION_DURATION = "7d";

export function signJwtToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName ?? user.full_name,
    },
    env.JWT_SECRET,
    { expiresIn: SESSION_DURATION }
  );
}

export function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function resolveUserFromRequest(req) {
  const token = extractBearerToken(req);
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (!decoded || typeof decoded.sub !== "string") return null;

    const rows = await query(
      `SELECT id, email, full_name, role, phone, location, headline, bio,
              skills, experience_summary, education_summary, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`,
      [decoded.sub]
    );
    return mapUserRow(rows[0]);
  } catch {
    return null;
  }
}

export async function optionalAuth(req, _res, next) {
  req.user = await resolveUserFromRequest(req);
  next();
}

export async function requireAuth(req, res, next) {
  const user = await resolveUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: "Authentication required. Please log in." });
  }
  req.user = user;
  next();
}

export function requireRole(expectedRole) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required. Please log in." });
    }
    if (req.user.role !== expectedRole) {
      const label = expectedRole === "employer" ? "Employer" : "Job Seeker";
      return res.status(403).json({
        error: `This action is restricted to ${label} accounts.`,
      });
    }

    if (expectedRole === "employer") {
      const profiles = await query(
        "SELECT * FROM employer_profiles WHERE user_id = ? LIMIT 1",
        [req.user.id]
      );
      if (!profiles[0]) {
        return res.status(404).json({ error: "Employer company profile not found." });
      }
      req.employerProfile = mapEmployerProfileRow(profiles[0]);
    }

    next();
  };
}
