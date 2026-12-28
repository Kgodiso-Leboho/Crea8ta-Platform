import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { authMiddleware, creatorOnly, brandOnly, adminOnly } from '../middleware/auth.js';

const router = Router();

// Public discovery analytics
router.get('/creators/trending', analyticsController.getTrendingCreators);
router.get('/campaigns/popular', analyticsController.getPopularCampaigns);

// Protected dashboard analytics
router.use(authMiddleware);

router.get('/creator/dashboard', creatorOnly, analyticsController.getCreatorAnalytics);
router.get('/brand/dashboard', brandOnly, analyticsController.getBrandAnalytics);
router.get('/campaign/:campaignId', brandOnly, analyticsController.getCampaignPerformance);

// Admin-only platform analytics
router.get('/platform/stats', adminOnly, analyticsController.getPlatformStatistics);
router.get('/growth/metrics', adminOnly, analyticsController.getGrowthMetrics);

export default router;
