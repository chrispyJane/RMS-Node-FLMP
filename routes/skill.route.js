import express from "express";
const router = express.Router();
import * as userController from "../controllers/user.controller.js";
import * as profileController from "../controllers/profile.controller.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import * as skillController from "../controllers/skill.controller.js";

router.get("/", requireAuth, skillController.displayAllSKills);
router.get("/:id", requireAuth, skillController.displaySkillById);
router.put("/:id", requireAuth,authorizeRoles(3), skillController.updateSkill);
router.delete("/:id", requireAuth,authorizeRoles(3), skillController.deleteSkill);
router.post("/", requireAuth,authorizeRoles(3), skillController.createSkill);

router.delete("/own/:id", requireAuth,authorizeRoles(2), skillController.deleteOwnSkill);
router.post("/own/", requireAuth,authorizeRoles(2), skillController.addOwnSkill);

export default router;