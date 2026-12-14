import cors from "cors";
import express from "express";
import { query } from "./config/db.js";
import { env } from "./config/env.js";
import { asyncHandler, errorHandler } from "./middleware/errorHandler.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

const app = express();

const allowedOrigins = env.FRONTEND_URL.split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    await query("SELECT 1 AS ok");
    res.status(200).json({
      status: "ok",
      database: "mysql",
      service: "jobsandtalentz-backend",
      timestamp: new Date().toISOString(),
    });
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/applications", applicationRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.use(errorHandler);

export default app;
