import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import * as analyticsService from '../services/analyticsService.js';

// Get creator analytics
export const getCreatorAnalytics = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await db.user.findUnique({ where: { id: userId } });
  if (user.role !== 'creator') {
    throw new AppError('Only creators can access their analytics', 403);
  }

  const analytics = await analyticsService.getCreatorAnalytics(userId);

  res.json({
    success: true,
    data: { analytics },
  });
});

// Get brand analytics
export const getBrandAnalytics = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await db.user.findUnique({ where: { id: userId } });
  if (user.role !== 'brand') {
    throw new AppError('Only brands can access their analytics', 403);
  }

  const analytics = await analyticsService.getBrandAnalytics(userId);

  res.json({
    success: true,
    data: { analytics },
  });
});

// Get campaign performance
export const getCampaignPerformance = asyncHandler(async (req, res) => {
  const { campaignId } = req.params;
  const { userId } = req.user;

  const campaign = await db.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign || campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  const performance = await analyticsService.getCampaignPerformance(campaignId);

  res.json({
    success: true,
    data: { performance },
  });
});

// Get platform statistics (admin only)
export const getPlatformStatistics = asyncHandler(async (req, res) => {
  // In production, add admin role check
  const stats = await analyticsService.getPlatformStatistics();

  res.json({
    success: true,
    data: { stats },
  });
});

// Get trending creators
export const getTrendingCreators = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const creators = await analyticsService.getTrendingCreators(parseInt(limit));

  res.json({
    success: true,
    data: { creators },
  });
});

// Get popular campaigns
export const getPopularCampaigns = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const campaigns = await analyticsService.getPopularCampaigns(parseInt(limit));

  res.json({
    success: true,
    data: { campaigns },
  });
});

// Get growth metrics
export const getGrowthMetrics = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;

  const metrics = await analyticsService.getGrowthMetrics(parseInt(days));

  res.json({
    success: true,
    data: { metrics },
  });
});
