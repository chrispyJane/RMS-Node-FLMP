import express from 'express';
const router = express.Router();

import * as profileController from '../controllers/profile.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

router.get('/detail/:id',requireAuth,profileController.getUserDetailById);
router.put('/info', requireAuth, profileController.updateOwnInfo);
router.put('/pass', requireAuth, profileController.updateOwnPassword);
router.post('/avatar', requireAuth, profileController.updateProfileImage);
router.delete('/avatar', requireAuth, profileController.deleteProfileImage);
router.post('/delete-acc', requireAuth, profileController.deleteOwnAccount);

export default router;

