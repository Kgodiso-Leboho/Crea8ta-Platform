import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { formatPaginationParams, getPaginationInfo } from '../utils/helpers.js';
import { sendApplicationNotificationEmail } from '../services/emailService.js';

// Apply to campaign (Creator only)
export const applyToCampaign = asyncHandler(async (req, res) => {
  const { campaignId } = req.params;
  const { userId } = req.user;
  const { proposal, proposedRate } = req.validatedData;

  // Verify user is a creator
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'creator') {
    throw new AppError('Only creators can apply to campaigns', 403);
  }

  // Check if campaign exists
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: { brand: true },
  });

  if (!campaign) {
    throw new AppError('Campaign not found', 404);
  }

  if (campaign.status !== 'active') {
    throw new AppError('Campaign is not accepting applications', 400);
  }

  // Check if already applied
  const existingApplication = await prisma.application.findUnique({
    where: {
      campaignId_creatorId: {
        campaignId,
        creatorId: userId,
      },
    },
  });

  if (existingApplication) {
    throw new AppError('You have already applied to this campaign', 409);
  }

  // Create application
  const application = await prisma.application.create({
    data: {
      campaignId,
      creatorId: userId,
      proposal,
      proposedRate,
    },
    include: {
      creator: { select: { name: true, email: true } },
      campaign: { select: { title: true } },
    },
  });

  // Send notification email to brand
  await sendApplicationNotificationEmail(
    campaign.brand.email,
    campaign.title,
    user.name
  );

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    data: { application },
  });
});

// Get campaign applications (Brand only)
export const getCampaignApplications = asyncHandler(async (req, res) => {
  const { campaignId } = req.params;
  const { userId } = req.user;
  const { page, limit, status } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  // Verify campaign ownership
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign || campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  const where = {
    campaignId,
    ...(status && { status }),
  };

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      include: {
        creator: {
          select: { id: true, name: true, avatarUrl: true, email: true },
        },
        campaign: { select: { title: true } },
      },
      skip,
      take,
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.application.count({ where }),
  ]);

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: { applications },
    pagination,
  });
});

// Update application status
export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;
  const { userId } = req.user;
  const { status, feedback } = req.body;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { campaign: true },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (application.campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  const updated = await prisma.application.update({
    where: { id: applicationId },
    data: {
      status,
      feedback,
      reviewedAt: new Date(),
    },
    include: {
      creator: { select: { name: true, email: true } },
      campaign: { select: { title: true } },
    },
  });

  res.json({
    success: true,
    message: `Application ${status}`,
    data: { application: updated },
  });
});

// Get creator's applications
export const getCreatorApplications = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page, limit, status } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    creatorId: userId,
    ...(status && { status }),
  };

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      include: {
        campaign: {
          select: { id: true, title: true, budget: true, deadline: true, platform: true },
        },
      },
      skip,
      take,
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.application.count({ where }),
  ]);

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: { applications },
    pagination,
  });
});

// Get application details
export const getApplicationDetails = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;
  const { userId } = req.user;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      creator: { select: { id: true, name: true, avatarUrl: true, email: true } },
      campaign: true,
    },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  // Verify user is either the creator or the brand owner
  if (application.creatorId !== userId && application.campaign.brandId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  res.json({
    success: true,
    data: { application },
  });
});

// Withdraw application (Creator only)
export const withdrawApplication = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;
  const { userId } = req.user;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (application.creatorId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  if (application.status !== 'pending') {
    throw new AppError('Can only withdraw pending applications', 400);
  }

  const updated = await prisma.application.update({
    where: { id: applicationId },
    data: { status: 'withdrawn' },
  });

  res.json({
    success: true,
    message: 'Application withdrawn successfully',
    data: { application: updated },
  });
});
