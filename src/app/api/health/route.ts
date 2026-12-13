import { NextResponse } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    const db = await ensureDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({
      status: "ok",
      database: process.env.DATABASE_URL ? "postgresql" : "pglite-local",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json({ status: "error", error: "Database unavailable" }, { status: 500 });
  }
}
