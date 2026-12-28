import { Router } from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { authMiddleware, brandOnly, creatorOnly } from '../middleware/auth.js';

const router = Router();

// Signed webhook endpoint (HMAC verified in controller)
router.post('/verify', paymentController.verifyPaymentWebhook);

// Protected routes
router.use(authMiddleware);

router.post('/initiate', brandOnly, paymentController.initiatePayment);
router.get('/earnings', creatorOnly, paymentController.getCreatorEarnings);
router.post('/withdraw', creatorOnly, paymentController.withdrawPendingFunds);
router.get('/spending', brandOnly, paymentController.getBrandSpending);
router.get('/history', paymentController.getTransactionHistory);

// Dynamic detail route placed last
router.get('/:paymentId', paymentController.getPaymentDetails);

export default router;
