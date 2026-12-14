import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { MAX_CV_FILE_SIZE_BYTES, MAX_CV_FILE_SIZE_LABEL } from "./constants.js";

const PDF_MAGIC_HEADER = "%PDF-";

export function validatePdfBuffer(fileName, mimeType, buffer) {
  const lowerName = (fileName || "").toLowerCase();
  if (!lowerName.endsWith(".pdf")) {
    return { valid: false, error: "Only PDF files (.pdf) are accepted for CVs." };
  }
  if (mimeType && mimeType !== "application/pdf" && mimeType !== "application/x-pdf") {
    return { valid: false, error: "Invalid file type. Please upload a valid PDF document." };
  }
  if (!buffer || buffer.byteLength === 0) {
    return { valid: false, error: "Uploaded PDF file is empty." };
  }
  if (buffer.byteLength > MAX_CV_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `CV file size exceeds the ${MAX_CV_FILE_SIZE_LABEL} limit.`,
    };
  }
  const header = buffer.subarray(0, 5).toString("utf8");
  if (header !== PDF_MAGIC_HEADER) {
    return {
      valid: false,
      error: "File content is not a valid PDF document (missing %PDF header).",
    };
  }
  return { valid: true };
}

export function sanitizeFileName(name) {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

/**
 * Stores uploaded PDFs in MySQL (database provider) so documents persist across
 * local and cloud deployments, while never exposing files in a public folder.
 */
export async function storeCvFile(userId, safeFileName, buffer) {
  const uniqueId = crypto.randomUUID();
  const key = `cvs/${userId}/${uniqueId}-${safeFileName}`;

  if (process.env.STORAGE_MODE === "local") {
    const localRoot = path.resolve(process.cwd(), ".uploads", userId);
    await fs.mkdir(localRoot, { recursive: true });
    const localPath = path.join(localRoot, `${uniqueId}-${safeFileName}`);
    await fs.writeFile(localPath, buffer);
    return {
      storageProvider: "local",
      storageKey: path.join(userId, `${uniqueId}-${safeFileName}`),
      fileContentBase64: null,
    };
  }

  return {
    storageProvider: "database",
    storageKey: key,
    fileContentBase64: buffer.toString("base64"),
  };
}

export async function loadCvBuffer(doc) {
  if (doc.storage_provider === "database" && doc.file_content_base64) {
    return Buffer.from(doc.file_content_base64, "base64");
  }
  if (doc.storage_provider === "local") {
    const fullPath = path.resolve(process.cwd(), ".uploads", doc.storage_key);
    return fs.readFile(fullPath);
  }
  throw new Error("Unsupported document storage provider or missing file content.");
}
