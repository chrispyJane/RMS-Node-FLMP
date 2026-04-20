import express from "express";
const router = express.Router();
import * as userController from "../controllers/user.controller.js";
import * as profileController from "../controllers/profile.controller.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

router.get("/", requireAuth, authorizeRoles(3), userController.getAllUsers);
router.get("/:id",requireAuth,authorizeRoles(3),profileController.getUserDetailById);
router.delete("/:id",requireAuth,authorizeRoles(3),userController.deleteUser);


export default router;
