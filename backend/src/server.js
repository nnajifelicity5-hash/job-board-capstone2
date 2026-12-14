import app from "./app.js";
import { initializeDatabase } from "./config/db.js";
import { env } from "./config/env.js";

async function startServer() {
  try {
    await initializeDatabase();
    console.log("MySQL schema verified and ready.");
  } catch (err) {
    console.error(
      "Warning: Could not auto-initialize MySQL on startup. Check DATABASE_URL in backend/.env:",
      err.message
    );
  }

  app.listen(env.PORT, () => {
    console.log(`Jobs&Talentz Express API listening on http://localhost:${env.PORT}`);
  });
}

startServer();
