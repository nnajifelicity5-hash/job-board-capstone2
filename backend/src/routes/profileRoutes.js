import { Router } from "express";
import {
  updateEmployerProfile,
  updateJobSeekerProfile,
} from "../controllers/profileController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.put(
  "/job-seeker",
  requireAuth,
  requireRole("job_seeker"),
  asyncHandler(updateJobSeekerProfile)
);

router.put(
  "/employer",
  requireAuth,
  requireRole("employer"),
  asyncHandler(updateEmployerProfile)
);

export default router;
