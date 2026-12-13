import { ensureDb } from "./bootstrap";

async function main() {
  await ensureDb();
  console.log("Database schema verified and seeded successfully.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
