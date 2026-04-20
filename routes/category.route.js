import express from "express";
const router = express.Router();
import * as userController from "../controllers/user.controller.js";
import * as profileController from "../controllers/profile.controller.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import * as categoryController from '../controllers/category.controller.js'

router.get("/", categoryController.displayAllCategories);
router.get("/:id",categoryController.displayCategoryById);
router.post("/", requireAuth,authorizeRoles(3), categoryController.createCategory); 
router.put("/:id", requireAuth,authorizeRoles(3), categoryController.updateCategory); 
router.delete("/:id", requireAuth,authorizeRoles(3), categoryController.deleteCategory); 

export default router;
