import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { authMiddleware, creatorOnly, brandOnly } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Creator analytics
router.get('/creator/dashboard', creatorOnly, analyticsController.getCreatorAnalytics);

// Brand analytics
router.get('/brand/dashboard', brandOnly, analyticsController.getBrandAnalytics);

// Campaign performance
router.get('/campaign/:campaignId', analyticsController.getCampaignPerformance);

// Public analytics (trending, popular)
router.get('/creators/trending', analyticsController.getTrendingCreators);
router.get('/campaigns/popular', analyticsController.getPopularCampaigns);

// Platform statistics (admin endpoint - can be protected)
router.get('/platform/stats', analyticsController.getPlatformStatistics);

// Growth metrics
router.get('/growth/metrics', analyticsController.getGrowthMetrics);

export default router;
