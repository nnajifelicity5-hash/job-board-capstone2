import multer from "multer";
import { ZodError } from "zod";
import { MAX_CV_FILE_SIZE_LABEL } from "../utils/constants.js";

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const flattened = err.flatten();
    const firstIssueMessage = err.issues[0]?.message;
    const message =
      firstIssueMessage || flattened.formErrors[0] || "Invalid input provided.";
    return res.status(400).json({
      error: message,
      fieldErrors: flattened.fieldErrors,
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        error: `CV file size exceeds the ${MAX_CV_FILE_SIZE_LABEL} limit.`,
      });
    }
    return res.status(400).json({ error: err.message || "File upload error." });
  }

  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  console.error("Unhandled Express error:", err);
  return res.status(500).json({
    error: "Internal server error. Please try again later.",
  });
}
