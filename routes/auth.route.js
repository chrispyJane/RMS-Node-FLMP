import express from 'express';
const router = express.Router();
import * as authController from '../controllers/auth.controller.js';
import {requireAuth} from'../middlewares/auth.middleware.js';

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forget-password', authController.forgetPassword);
router.post('/verify-otp', authController.verifyOTP);
router.post('/reset-password', authController.resetPassword);

router.get('/me',requireAuth, authController.getMe);

router.delete('/logout',requireAuth, authController.logout);

export default router;

