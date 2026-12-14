import { Router } from "express";
import { getCompanyById } from "../controllers/companyController.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.get("/:id", asyncHandler(getCompanyById));

export default router;
