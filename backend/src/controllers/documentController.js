import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { query } from "../config/db.js";
import { isValidUuid, mapDocumentRow } from "../utils/formatters.js";
import {
  loadCvBuffer,
  sanitizeFileName,
  storeCvFile,
  validatePdfBuffer,
} from "../utils/storage.js";

export async function listMyDocuments(req, res) {
  const docs = await query(
    `SELECT id, original_file_name, mime_type, file_size_bytes,
            storage_provider, is_default_cv, uploaded_at
     FROM uploaded_documents
     WHERE user_id = ?
     ORDER BY uploaded_at DESC`,
    [req.user.id]
  );

  return res.status(200).json({ documents: docs.map(mapDocumentRow) });
}

export async function uploadDocument(req, res) {
  const file = req.file;
  const makeDefault = req.body?.isDefaultCv === "true";

  if (!file) {
    return res.status(400).json({ error: "Please attach a PDF file to upload." });
  }

  const validation = validatePdfBuffer(file.originalname, file.mimetype, file.buffer);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const safeName = sanitizeFileName(file.originalname);
  const stored = await storeCvFile(req.user.id, safeName, file.buffer);

  if (makeDefault) {
    await query(
      "UPDATE uploaded_documents SET is_default_cv = 0 WHERE user_id = ?",
      [req.user.id]
    );
  }

  const docId = crypto.randomUUID();
  await query(
    `INSERT INTO uploaded_documents (
      id, user_id, original_file_name, mime_type, file_size_bytes,
      storage_provider, storage_key, file_content_base64, is_default_cv
    ) VALUES (?, ?, ?, 'application/pdf', ?, ?, ?, ?, ?)`,
    [
      docId,
      req.user.id,
      safeName,
      file.buffer.byteLength,
      stored.storageProvider,
      stored.storageKey,
      stored.fileContentBase64,
      makeDefault ? 1 : 0,
    ]
  );

  const [created] = await query(
    `SELECT id, original_file_name, mime_type, file_size_bytes,
            storage_provider, is_default_cv, uploaded_at
     FROM uploaded_documents WHERE id = ? LIMIT 1`,
    [docId]
  );

  return res.status(201).json({ document: mapDocumentRow(created) });
}

export async function downloadDocument(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid document ID." });
  }

  const rows = await query(
    "SELECT * FROM uploaded_documents WHERE id = ? LIMIT 1",
    [id]
  );
  const doc = rows[0];
  if (!doc) {
    return res.status(404).json({ error: "Document not found." });
  }

  let authorized = doc.user_id === req.user.id;

  if (!authorized && req.user.role === "employer") {
    const matches = await query(
      `SELECT a.id AS application_id
       FROM applications a
       INNER JOIN job_listings j ON a.job_id = j.id
       INNER JOIN employer_profiles e ON j.employer_id = e.id
       WHERE a.cv_document_id = ? AND e.user_id = ?
       LIMIT 1`,
      [doc.id, req.user.id]
    );
    authorized = matches.length > 0;
  }

  if (!authorized) {
    return res
      .status(403)
      .json({ error: "You do not have permission to access this CV document." });
  }

  const buffer = await loadCvBuffer(doc);
  const forceDownload = req.query.download === "1";
  const disposition = forceDownload ? "attachment" : "inline";

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `${disposition}; filename="${doc.original_file_name}"`
  );
  res.setHeader("Content-Length", String(buffer.byteLength));
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  return res.status(200).send(buffer);
}

export async function deleteDocument(req, res) {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: "Invalid document ID." });
  }

  const docs = await query(
    "SELECT * FROM uploaded_documents WHERE id = ? AND user_id = ? LIMIT 1",
    [id, req.user.id]
  );
  const doc = docs[0];
  if (!doc) {
    return res.status(404).json({ error: "Document not found." });
  }

  const attachedApps = await query(
    "SELECT id FROM applications WHERE cv_document_id = ? LIMIT 1",
    [doc.id]
  );
  if (attachedApps.length > 0) {
    return res.status(409).json({
      error:
        "This CV is attached to an existing job application and cannot be deleted.",
    });
  }

  await query("DELETE FROM uploaded_documents WHERE id = ? AND user_id = ?", [
    id,
    req.user.id,
  ]);

  if (doc.storage_provider === "local") {
    const localPath = path.resolve(process.cwd(), ".uploads", doc.storage_key);
    await fs.unlink(localPath).catch(() => undefined);
  }

  return res.status(200).json({ success: true });
}
