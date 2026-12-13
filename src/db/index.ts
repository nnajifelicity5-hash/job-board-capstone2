import { Pool } from "pg";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

export type AppDatabase = NodePgDatabase<typeof schema>;

type GlobalDbState = typeof globalThis & {
  __tbDb?: AppDatabase;
  __tbPool?: Pool;
  __tbPglite?: PGlite;
  __tbInitPromise?: Promise<void>;
  __tbUsingPostgres?: boolean;
};

const globalState = globalThis as GlobalDbState;

function getLocalPgliteDir(): string {
  const cwdDataDir = path.join(process.cwd(), ".data", "pglite");
  try {
    fs.mkdirSync(cwdDataDir, { recursive: true });
    return cwdDataDir;
  } catch {
    const tmpDir = path.join("/tmp", "jobsandtalentz-pglite");
    fs.mkdirSync(tmpDir, { recursive: true });
    return tmpDir;
  }
}

export function isUsingExternalPostgres(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getDbClient(): AppDatabase {
  if (globalState.__tbDb) {
    return globalState.__tbDb;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    const pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
    });
    globalState.__tbPool = pool;
    globalState.__tbUsingPostgres = true;
    globalState.__tbDb = drizzlePg(pool, { schema });
    return globalState.__tbDb;
  }

  const dataDir = getLocalPgliteDir();
  const pglite = new PGlite(dataDir);
  globalState.__tbPglite = pglite;
  globalState.__tbUsingPostgres = false;
  globalState.__tbDb = drizzlePglite(pglite, { schema }) as unknown as AppDatabase;
  return globalState.__tbDb;
}

export async function executeRawSql(sqlText: string): Promise<void> {
  getDbClient();
  if (globalState.__tbUsingPostgres && globalState.__tbPool) {
    await globalState.__tbPool.query(sqlText);
    return;
  }
  if (globalState.__tbPglite) {
    await globalState.__tbPglite.exec(sqlText);
    return;
  }
  throw new Error("Database client is not initialized.");
}
