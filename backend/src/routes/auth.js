import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateRequest, registerSchema, loginSchema, passwordResetSchema, newPasswordSchema } from '../middleware/validation.js';
import { authLimiter } from '../config/rateLimiter.js';

const router = Router();

// Public routes
router.post('/register', authLimiter, validateRequest(registerSchema), authController.register);
router.post('/login', authLimiter, validateRequest(loginSchema), authController.login);
router.post('/refresh', authController.refreshToken);
router.get('/verify/:token', authLimiter, authController.verifyEmail);
router.post('/forgot-password', authLimiter, validateRequest(passwordResetSchema), authController.forgotPassword);
router.post('/reset-password', authLimiter, validateRequest(newPasswordSchema), authController.resetPassword);

// Protected routes
router.post('/resend-verification', authMiddleware, authLimiter, authController.resendVerification);
router.post('/logout', authMiddleware, authController.logout);

export default router;
