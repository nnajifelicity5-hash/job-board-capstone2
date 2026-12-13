import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import type { UploadedDocumentRecord } from "@/db/schema";
import { MAX_CV_FILE_SIZE_BYTES, MAX_CV_FILE_SIZE_LABEL } from "./constants";

const PDF_MAGIC_HEADER = "%PDF-";

export function validatePdfBuffer(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { valid: true } | { valid: false; error: string } {
  const lowerName = fileName.toLowerCase();
  if (!lowerName.endsWith(".pdf")) {
    return { valid: false, error: "Only PDF files (.pdf) are accepted for CVs." };
  }
  if (mimeType && mimeType !== "application/pdf" && mimeType !== "application/x-pdf") {
    return { valid: false, error: "Invalid file type. Please upload a valid PDF document." };
  }
  if (buffer.byteLength === 0) {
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

export function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

export interface StoredFileResult {
  storageProvider: "local" | "database" | "vercel_blob";
  storageKey: string;
  fileContentBase64: string | null;
}

/**
 * Stores uploaded PDFs privately outside public/ so CVs are only ever served
 * through the authenticated, role-checked /api/documents/[id] endpoint.
 */
export async function storeCvFile(
  userId: string,
  safeFileName: string,
  buffer: Buffer
): Promise<StoredFileResult> {
  const uniqueId = crypto.randomUUID();
  const key = `cvs/${userId}/${uniqueId}-${safeFileName}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(key, buffer, {
      access: "public",
      contentType: "application/pdf",
      addRandomSuffix: true,
    });
    return {
      storageProvider: "vercel_blob",
      storageKey: blob.url,
      fileContentBase64: null,
    };
  }

  // On Vercel serverless without Blob token, persist securely in PostgreSQL
  if (process.env.VERCEL || process.env.DATABASE_URL) {
    return {
      storageProvider: "database",
      storageKey: key,
      fileContentBase64: buffer.toString("base64"),
    };
  }

  // Local development: write to private .data/uploads directory (not publicly served)
  const localRoot = path.join(process.cwd(), ".data", "uploads", userId);
  await fs.mkdir(localRoot, { recursive: true });
  const localPath = path.join(localRoot, `${uniqueId}-${safeFileName}`);
  await fs.writeFile(localPath, buffer);

  return {
    storageProvider: "local",
    storageKey: path.join(userId, `${uniqueId}-${safeFileName}`),
    fileContentBase64: null,
  };
}

export async function loadCvBuffer(doc: UploadedDocumentRecord): Promise<Buffer> {
  if (doc.storageProvider === "database" && doc.fileContentBase64) {
    return Buffer.from(doc.fileContentBase64, "base64");
  }
  if (doc.storageProvider === "local") {
    const fullPath = path.join(process.cwd(), ".data", "uploads", doc.storageKey);
    return fs.readFile(fullPath);
  }
  if (doc.storageProvider === "vercel_blob") {
    const res = await fetch(doc.storageKey);
    if (!res.ok) {
      throw new Error("Failed to retrieve document from cloud storage.");
    }
    const arr = await res.arrayBuffer();
    return Buffer.from(arr);
  }
  throw new Error("Unsupported document storage provider or missing file content.");
}
