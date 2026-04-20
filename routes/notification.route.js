import express from 'express';
const router = express.Router();

import * as notificationController from '../controllers/notification.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

router.get('/',requireAuth,notificationController.displayAllNotification);
router.get('/:id',requireAuth,notificationController.displayNotification);
router.put('/:id/mark-read',requireAuth,notificationController.markNotiAsRead);
router.put('/:id/mark-unread',requireAuth,notificationController.markNotiAsUnRead);
router.put('/mark-all-read',requireAuth,notificationController.markAllNotiAsRead);
router.delete('/:id',requireAuth,notificationController.deleteNotification);


export default router;

