import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  DATABASE_URL: process.env.DATABASE_URL?.trim() || "",
  JWT_SECRET:
    process.env.JWT_SECRET?.trim() ||
    "jobsandtalentz-local-dev-jwt-secret-change-in-prod",
  FRONTEND_URL: process.env.FRONTEND_URL?.trim() || "http://localhost:5173",
  DB_SSL: process.env.DB_SSL === "true",
  NODE_ENV: process.env.NODE_ENV || "development",
};
