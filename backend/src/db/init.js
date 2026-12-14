import { initializeDatabase } from "../config/db.js";

async function main() {
  await initializeDatabase();
  console.log("MySQL schema verified and seeded successfully.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to initialize MySQL database:", err);
  process.exit(1);
});
