import { Router } from "express";
import {
  createApplication,
  listApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", requireAuth, asyncHandler(listApplications));

router.post(
  "/",
  requireAuth,
  requireRole("job_seeker"),
  asyncHandler(createApplication)
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("employer"),
  asyncHandler(updateApplicationStatus)
);

export default router;
