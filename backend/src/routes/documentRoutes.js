import { Router } from "express";
import multer from "multer";
import {
  deleteDocument,
  downloadDocument,
  listMyDocuments,
  uploadDocument,
} from "../controllers/documentController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { MAX_CV_FILE_SIZE_BYTES } from "../utils/constants.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CV_FILE_SIZE_BYTES },
});

const router = Router();

router.get(
  "/",
  requireAuth,
  requireRole("job_seeker"),
  asyncHandler(listMyDocuments)
);

router.post(
  "/",
  requireAuth,
  requireRole("job_seeker"),
  upload.single("file"),
  asyncHandler(uploadDocument)
);

router.get("/:id", requireAuth, asyncHandler(downloadDocument));

router.delete(
  "/:id",
  requireAuth,
  requireRole("job_seeker"),
  asyncHandler(deleteDocument)
);

export default router;
