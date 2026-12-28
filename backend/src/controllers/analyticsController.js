import prisma from '../config/database.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import * as analyticsService from '../services/analyticsService.js';

export const getCreatorAnalytics = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'creator') {
    throw new AppError('Only creators can access their analytics', 403);
  }

  const analytics = await analyticsService.getCreatorAnalytics(userId);

  res.json({
    success: true,
    data: { analytics },
  });
});

export const getBrandAnalytics = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'brand') {
    throw new AppError('Only brands can access their analytics', 403);
  }

  const analytics = await analyticsService.getBrandAnalytics(userId);

  res.json({
    success: true,
    data: { analytics },
  });
});

export const getCampaignPerformance = asyncHandler(async (req, res) => {
  const { campaignId } = req.params;
  const { userId } = req.user;

  const campaign = await prisma.campaign.findUnique({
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

export const getPlatformStatistics = asyncHandler(async (req, res) => {
  const stats = await analyticsService.getPlatformStatistics();

  res.json({
    success: true,
    data: { stats },
  });
});

export const getTrendingCreators = asyncHandler(async (req, res) => {
  const rawLimit = parseInt(String(req.query.limit ?? '10'), 10);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(50, rawLimit)) : 10;
  const creators = await analyticsService.getTrendingCreators(limit);

  res.json({
    success: true,
    data: { creators },
  });
});

export const getPopularCampaigns = asyncHandler(async (req, res) => {
  const rawLimit = parseInt(String(req.query.limit ?? '10'), 10);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(50, rawLimit)) : 10;
  const campaigns = await analyticsService.getPopularCampaigns(limit);

  res.json({
    success: true,
    data: { campaigns },
  });
});

export const getGrowthMetrics = asyncHandler(async (req, res) => {
  const rawDays = parseInt(String(req.query.days ?? '30'), 10);
  const days = Number.isFinite(rawDays) ? Math.max(1, Math.min(365, rawDays)) : 30;
  const metrics = await analyticsService.getGrowthMetrics(days);

  res.json({
    success: true,
    data: { metrics },
  });
});
