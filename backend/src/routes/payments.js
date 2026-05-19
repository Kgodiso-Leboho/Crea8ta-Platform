import { Router } from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { authMiddleware, brandOnly, creatorOnly } from '../middleware/auth.js';

const router = Router();

// Payment webhook (public)
router.post('/verify', paymentController.verifyPaymentWebhook);

// Protected routes
router.use(authMiddleware);

// Brand routes
router.post('/initiate', brandOnly, paymentController.initiatePayment);

// Creator routes
router.get('/earnings', creatorOnly, paymentController.getCreatorEarnings);

// Brand routes
router.get('/spending', brandOnly, paymentController.getBrandSpending);

// Transaction history (for both creators and brands)
router.get('/history', paymentController.getTransactionHistory);

// Payment details
router.get('/:paymentId', paymentController.getPaymentDetails);

export default router;
