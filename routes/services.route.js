import express from "express";
const router = express.Router();
import * as serviceController from "../controllers/services.controller.js";
import * as jobApplyController from "../controllers/jobApplication.controller.js";
import { authorizeRoles,checkJobOwner, checkServiceOwner } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

router.post("/", requireAuth,authorizeRoles(2), serviceController.createService);
router.get("/", requireAuth, serviceController.displayAllServices);
router.get("/public",  serviceController.displayAllServices);
router.get("/public/:id", serviceController.displayServiceDetail);
router.get("/:id", requireAuth, serviceController.displayServiceDetail);
router.put("/:id", requireAuth,authorizeRoles(2,3),checkServiceOwner, serviceController.updateService);
router.delete("/:id", requireAuth,authorizeRoles(2,3),checkServiceOwner, serviceController.deleteService);

router.post("/:id/thumbnail",requireAuth,authorizeRoles(2,3),checkServiceOwner,serviceController.updateServiceThumbnail);
router.delete("/:id/thumbnail",requireAuth,authorizeRoles(2,3),checkServiceOwner,serviceController.deleteServiceThumbnail);

export default router;
