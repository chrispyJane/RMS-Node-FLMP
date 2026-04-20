import express from 'express';
const router = express.Router();

import * as reviewController from "../controllers/review.controller.js";
import * as jobApplyController from "../controllers/jobApplication.controller.js";
import { authorizeRoles,checkJobOwner, checkServiceOwner } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

router.post("/", requireAuth,authorizeRoles(1), reviewController.createReview);
router.get("/own", requireAuth,authorizeRoles(2), reviewController.getAllOwnReview);
router.get("/my-review", requireAuth,authorizeRoles(1), reviewController.getClientReview);
router.get("/freelancer/:id", requireAuth, reviewController.getAllFreelancerReview);
// router.get("/", requireAuth, reviewController.getAllOwnReview);
// router.get("/:id", requireAuth, reviewController.getAllOwnReview);

export default router;