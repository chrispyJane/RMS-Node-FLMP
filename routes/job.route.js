import express from "express";
const router = express.Router();
import * as jobController from "../controllers/jobs.controller.js";
import * as jobApplyController from "../controllers/jobApplication.controller.js";
import { authorizeRoles,checkJobOwner, checkJobOwnerOrAdmin } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

router.post("/", requireAuth,authorizeRoles(1), jobController.createJob);
router.get("/", requireAuth, jobController.displayAllJob);
router.get("/public", jobController.displayAllJobPublic);
router.get("/public/:id", jobController.displayJobDetailPublic);
router.get("/:id", requireAuth, jobController.displayJobDetail);
router.put("/:id", requireAuth,authorizeRoles(1),checkJobOwner, jobController.updateJob);
router.put("/:id/status", requireAuth,authorizeRoles(1),checkJobOwner, jobController.updateJobStatus);
router.delete("/:id", requireAuth,authorizeRoles(1,3),checkJobOwnerOrAdmin, jobController.deleteJob);

router.post("/:id/thumbnail",requireAuth,authorizeRoles(1),checkJobOwner,jobController.updateJobThumbnail);
router.delete("/:id/thumbnail",requireAuth,authorizeRoles(1),checkJobOwner,jobController.deleteJobThumbnail);

router.get("/application/own",requireAuth,authorizeRoles(2),jobApplyController.displayAllOwnApplication);
router.get("/application/:id",requireAuth,jobApplyController.displayDetailApplication);
router.post("/:id/application",requireAuth,authorizeRoles(2),jobApplyController.postApplyJob);


router.get("/:id/application",requireAuth,authorizeRoles(1),checkJobOwner,jobApplyController.displayAllJobApplication);
router.put("/approve-application/:id",requireAuth,authorizeRoles(1),jobApplyController.approveApplication);
router.put("/reject-application/:id",requireAuth,authorizeRoles(1),jobApplyController.rejectApplication);

export default router;

