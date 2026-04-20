import express from "express";
const router = express.Router();
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import * as summaryController from "../controllers/summary.controller.js";

router.get("/freelancer", requireAuth, authorizeRoles(2), summaryController.getFreelancerSummary);
router.get("/client", requireAuth, authorizeRoles(1), summaryController.getClientSummary);
router.get("/client/:id/work-history", requireAuth, authorizeRoles(1,3), summaryController.getClientWorkHistory);
router.get("/admin", requireAuth, authorizeRoles(3), summaryController.getAdminSummary);

export default router;