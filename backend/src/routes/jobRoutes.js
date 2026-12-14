import { Router } from "express";
import {
  createJob,
  deleteJob,
  getHomeOverview,
  getJobById,
  listJobs,
  updateJob,
} from "../controllers/jobController.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.get("/overview", asyncHandler(getHomeOverview));
router.get("/", optionalAuth, asyncHandler(listJobs));
router.get("/:id", optionalAuth, asyncHandler(getJobById));
router.post("/", requireAuth, requireRole("employer"), asyncHandler(createJob));
router.put("/:id", requireAuth, requireRole("employer"), asyncHandler(updateJob));
router.delete("/:id", requireAuth, requireRole("employer"), asyncHandler(deleteJob));

export default router;
