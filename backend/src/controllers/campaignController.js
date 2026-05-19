import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { formatPaginationParams, getPaginationInfo } from '../utils/helpers.js';
import { sendApplicationNotificationEmail } from '../services/emailService.js';

// Create campaign (Brand only)
export const createCampaign = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { title, description, budget, category, platform, niche, deliverables, requirements, deadline, startDate, endDate, maxCreators } = req.validatedData;

  // Verify user is a brand
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user.role !== 'brand') {
    throw new AppError('Only brands can create campaigns', 403);
  }

  const campaign = await prisma.campaign.create({
    data: {
      brandId: userId,
      title,
      description,
      budget,
      category,
      platform,
      niche,
      deliverables,
      requirements,
      deadline: new Date(deadline),
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      maxCreators,
      status: 'draft',
    },
  });

  res.status(201).json({
    success: true,
    message: 'Campaign created successfully',
    data: { campaign },
  });
});

// List campaigns with filters
export const listCampaigns = asyncHandler(async (req, res) => {
  const { page, limit, category, platform, status, niche, minBudget, maxBudget } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    status: { in: ['active', 'completed'] }, 
    ...(category && { category }),
    ...(platform && { platform }),
    ...(niche && { niche }),
    ...(minBudget && { budget: { gte: parseFloat(minBudget) } }),
    ...(maxBudget && { budget: { lte: parseFloat(maxBudget) } }),
  };

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        brand: {
          select: { id: true, name: true, avatarUrl: true },
        },
        applications: {
          select: { id: true, creatorId: true },
        },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.campaign.count({ where }),
  ]);

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: { campaigns },
    pagination,
  });
});

// Get campaign details
export const getCampaignDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      brand: {
        select: { id: true, name: true, avatarUrl: true, brandProfile: true },
      },
      applications: {
        include: {
          creator: {
            select: { id: true, name: true, avatarUrl: true },
          },
        },
      },
    },
  });

  if (!campaign) {
    throw new AppError('Campaign not found', 404);
  }

  res.json({
    success: true,
    data: { campaign },
  });
});

// Update campaign
export const updateCampaign = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;
  const updateData = req.validatedData;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
  });

  if (!campaign) {
    throw new AppError('Campaign not found', 404);
  }

  if (campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  const updated = await prisma.campaign.update({
    where: { id },
    data: {
      ...updateData,
      ...(updateData.deadline && { deadline: new Date(updateData.deadline) }),
    },
  });

  res.json({
    success: true,
    message: 'Campaign updated successfully',
    data: { campaign: updated },
  });
});

// Delete campaign
export const deleteCampaign = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
  });

  if (!campaign) {
    throw new AppError('Campaign not found', 404);
  }

  if (campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  await prisma.campaign.delete({
    where: { id },
  });

  res.json({
    success: true,
    message: 'Campaign deleted successfully',
  });
});

// Get brand's campaigns
export const getBrandCampaigns = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page, limit, status } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    brandId: userId,
    ...(status && { status }),
  };

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        applications: { select: { id: true, status: true } },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.campaign.count({ where }),
  ]);

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: { campaigns },
    pagination,
  });
});

// Publish campaign (change status from draft to active)
export const publishCampaign = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
  });

  if (!campaign) {
    throw new AppError('Campaign not found', 404);
  }

  if (campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  if (campaign.status !== 'draft') {
    throw new AppError('Only draft campaigns can be published', 400);
  }

  const updated = await prisma.campaign.update({
    where: { id },
    data: { status: 'active' },
  });

  res.json({
    success: true,
    message: 'Campaign published successfully',
    data: { campaign: updated },
  });
});

// Close campaign
export const closeCampaign = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
  });

  if (!campaign) {
    throw new AppError('Campaign not found', 404);
  }

  if (campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  const updated = await prisma.campaign.update({
    where: { id },
    data: { status: 'completed' },
  });

  res.json({
    success: true,
    message: 'Campaign closed successfully',
    data: { campaign: updated },
  });
});
