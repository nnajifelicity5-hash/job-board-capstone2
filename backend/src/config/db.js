import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { env } from "./env.js";
import { seedDatabaseIfEmpty } from "../db/seedData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pool = null;

function shouldUseSsl(databaseUrl) {
  if (env.DB_SSL) return true;
  const lower = databaseUrl.toLowerCase();
  if (lower.includes("ssl=false") || lower.includes("sslmode=disable")) return false;
  return (
    lower.includes("tidbcloud.com") ||
    lower.includes("ssl=true") ||
    lower.includes("ssl-mode=required") ||
    lower.includes("sslmode=require") ||
    lower.includes('"rejectunauthorized"')
  );
}

function createMysqlPool() {
  if (!env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is missing. Set DATABASE_URL in backend/.env (see backend/.env.example)."
    );
  }

  // Strip URL query params like ?ssl=... so mysql2 doesn't warn/override our explicit ssl object
  const cleanUri = env.DATABASE_URL.split("?")[0];
  const useSsl = shouldUseSsl(env.DATABASE_URL);

  return mysql.createPool({
    uri: cleanUri,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ...(useSsl ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
  });
}

export function getPool() {
  if (!pool) {
    pool = createMysqlPool();
  }
  return pool;
}

/**
 * Allows automated tests to inject an in-memory mock pool without modifying production logic.
 */
export function setPoolForTesting(customPool) {
  pool = customPool;
}

export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export function parseSqlStatements(schemaSql) {
  const withoutLineComments = schemaSql
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  return withoutLineComments
    .split(";")
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);
}

export async function initializeDatabase() {
  const dbPool = getPool();
  const schemaPath = path.resolve(__dirname, "../../schema.sql");
  const schemaSql = await fs.readFile(schemaPath, "utf8");
  const statements = parseSqlStatements(schemaSql);

  const conn = await dbPool.getConnection();
  try {
    for (const stmt of statements) {
      await conn.query(stmt);
    }

    // Confirm parent table exists before seeding
    const [tables] = await conn.query("SHOW TABLES LIKE 'users'");
    if (!Array.isArray(tables) || tables.length === 0) {
      throw new Error("Expected 'users' table to exist after schema initialization.");
    }
  } finally {
    conn.release();
  }

  await seedDatabaseIfEmpty(dbPool);
}
