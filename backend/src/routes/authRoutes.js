import { Router } from "express";
import {
  login,
  logout,
  me,
  registerEmployer,
  registerJobSeeker,
} from "../controllers/authController.js";
import { optionalAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.post("/register/job-seeker", asyncHandler(registerJobSeeker));
router.post("/register/employer", asyncHandler(registerEmployer));
router.post("/login", asyncHandler(login));
router.post("/logout", asyncHandler(logout));
router.get("/me", optionalAuth, asyncHandler(me));

export default router;
