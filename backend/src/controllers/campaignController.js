import prisma from '../config/database.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { formatPaginationParams, getPaginationInfo } from '../utils/helpers.js';

export const createCampaign = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const {
    title,
    description,
    budget,
    category,
    platform,
    niche,
    deliverables,
    requirements,
    deadline,
    startDate,
    endDate,
    maxCreators,
    status,
  } = req.validatedData;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'brand') {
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
      requirements: requirements ?? [],
      deadline: new Date(deadline),
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      maxCreators,
      status: status === 'active' ? 'active' : 'draft',
    },
    include: {
      brand: {
        select: { id: true, name: true, avatarUrl: true, brandProfile: true },
      },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Campaign created successfully',
    data: { campaign },
  });
});

export const listCampaigns = asyncHandler(async (req, res) => {
  const { page, limit, category, platform, niche, minBudget, maxBudget, status } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const parsedMin = minBudget !== undefined ? parseFloat(String(minBudget)) : NaN;
  const parsedMax = maxBudget !== undefined ? parseFloat(String(maxBudget)) : NaN;
  const hasMin = Number.isFinite(parsedMin) && parsedMin >= 0;
  const hasMax = Number.isFinite(parsedMax) && parsedMax >= 0;

  const allowedPublicStatuses = ['active', 'completed'];
  const statusFilter =
    typeof status === 'string' && allowedPublicStatuses.includes(status)
      ? status
      : { in: allowedPublicStatuses };

  const where = {
    status: statusFilter,
    ...(category && { category: { equals: String(category), mode: 'insensitive' } }),
    ...(platform && { platform: { equals: String(platform), mode: 'insensitive' } }),
    ...(niche && { niche: { equals: String(niche), mode: 'insensitive' } }),
    ...((hasMin || hasMax) && {
      budget: {
        ...(hasMin && { gte: parsedMin }),
        ...(hasMax && { lte: parsedMax }),
      },
    }),
  };

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        brand: {
          select: { id: true, name: true, avatarUrl: true, brandProfile: true },
        },
        _count: {
          select: { applications: true },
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

export const getCampaignDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Never expose private creator applications or emails on public campaign details
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      brand: {
        select: { id: true, name: true, avatarUrl: true, brandProfile: true },
      },
      _count: {
        select: { applications: true },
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
      ...(updateData.startDate && { startDate: new Date(updateData.startDate) }),
      ...(updateData.endDate && { endDate: new Date(updateData.endDate) }),
    },
  });

  res.json({
    success: true,
    message: 'Campaign updated successfully',
    data: { campaign: updated },
  });
});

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

export const getBrandCampaigns = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page, limit, status } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    brandId: userId,
    ...(status && { status: String(status) }),
  };

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        applications: {
          select: {
            id: true,
            status: true,
            creatorId: true,
            proposal: true,
            proposedRate: true,
            submittedAt: true,
            creator: {
              select: { id: true, name: true, avatarUrl: true, creatorProfile: true },
            },
          },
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
