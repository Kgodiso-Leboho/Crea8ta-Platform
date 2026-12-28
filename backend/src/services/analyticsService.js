import prisma from '../config/database.js';
import logger from '../config/logger.js';

// Get creator analytics
export const getCreatorAnalytics = async (creatorId) => {
  try {
    const profile = await prisma.creatorProfile.findUnique({
      where: { userId: creatorId },
    });

    const applications = await prisma.application.findMany({
      where: { creatorId },
    });

    const acceptedApplications = applications.filter((app) => app.status === 'accepted');

    const earnings = await prisma.earning.aggregate({
      where: { creatorId },
      _sum: { amount: true },
      _count: { id: true },
    });

    const messages = await prisma.message.findMany({
      where: { receiverId: creatorId },
    });

    const unreadMessages = messages.filter((msg) => msg.status !== 'read');

    return {
      followers: profile?.followers || 0,
      engagementRate: profile?.engagementRate || 0,
      monthlyViews: profile?.monthlyViews || 0,
      avgRate: profile?.avgRate || 0,
      totalApplications: applications.length,
      acceptedApplications: acceptedApplications.length,
      totalEarnings: earnings._sum.amount || 0,
      totalPayments: earnings._count.id || 0,
      unreadMessages: unreadMessages.length,
      conversionRate: applications.length > 0 ? (acceptedApplications.length / applications.length) * 100 : 0,
    };
  } catch (error) {
    logger.error(error, 'Failed to get creator analytics');
    throw error;
  }
};

// Get brand analytics
export const getBrandAnalytics = async (brandId) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      where: { brandId },
    });

    const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;

    const applications = await prisma.application.findMany({
      where: {
        campaign: {
          brandId,
        },
      },
    });

    const acceptedApplications = applications.filter((a) => a.status === 'accepted');

    const payments = await prisma.payment.findMany({
      where: {
        application: {
          campaign: {
            brandId,
          },
        },
      },
    });

    const completedPayments = payments.filter((p) => p.status === 'completed');

    const totalSpent = completedPayments.reduce((sum, p) => sum + p.amount, 0);

    return {
      totalCampaigns: campaigns.length,
      activeCampaigns,
      totalApplications: applications.length,
      acceptedApplications: acceptedApplications.length,
      totalPayments: payments.length,
      completedPayments: completedPayments.length,
      totalSpent,
      averageBudget: campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + c.budget, 0) / campaigns.length : 0,
      averageCost: completedPayments.length > 0 ? totalSpent / completedPayments.length : 0,
      acceptanceRate: applications.length > 0 ? (acceptedApplications.length / applications.length) * 100 : 0,
    };
  } catch (error) {
    logger.error(error, 'Failed to get brand analytics');
    throw error;
  }
};

// Get campaign performance
export const getCampaignPerformance = async (campaignId) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        applications: {
          include: {
            payment: true,
          },
        },
      },
    });

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    const totalApplications = campaign.applications.length;
    const acceptedApplications = campaign.applications.filter((a) => a.status === 'accepted').length;
    const rejectedApplications = campaign.applications.filter((a) => a.status === 'rejected').length;
    const completedPayments = campaign.applications.filter((a) => a.payment?.status === 'completed').length;

    const totalBudgetAllocated = campaign.applications
      .filter((a) => a.status === 'accepted')
      .reduce((sum, a) => sum + a.proposedRate, 0);

    return {
      campaignId,
      title: campaign.title,
      totalApplications,
      acceptedApplications,
      rejectedApplications,
      completedPayments,
      budget: campaign.budget,
      budgetAllocated: totalBudgetAllocated,
      remainingBudget: campaign.budget - totalBudgetAllocated,
      applicationRate: totalApplications > 0 ? (acceptedApplications / totalApplications) * 100 : 0,
      completionRate: acceptedApplications > 0 ? (completedPayments / acceptedApplications) * 100 : 0,
    };
  } catch (error) {
    logger.error(error, 'Failed to get campaign performance');
    throw error;
  }
};

// Get platform statistics
export const getPlatformStatistics = async () => {
  try {
    const [totalUsers, totalCreators, totalBrands, totalCampaigns, totalApplications, totalRevenue] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: 'creator' } }),
        prisma.user.count({ where: { role: 'brand' } }),
        prisma.campaign.count(),
        prisma.application.count(),
        prisma.payment.aggregate({
          where: { status: 'completed' },
          _sum: { amount: true },
        }),
      ]);

    return {
      totalUsers,
      totalCreators,
      totalBrands,
      totalCampaigns,
      totalApplications,
      totalRevenue: totalRevenue._sum.amount || 0,
      platformFees: (totalRevenue._sum.amount || 0) * 0.05, // 5% platform fee
    };
  } catch (error) {
    logger.error(error, 'Failed to get platform statistics');
    throw error;
  }
};

// Get trending creators
export const getTrendingCreators = async (limit = 10) => {
  try {
    const creators = await prisma.creatorProfile.findMany({
      take: limit,
      orderBy: [{ followers: 'desc' }, { engagementRate: 'desc' }],
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, location: true },
        },
      },
    });

    return creators;
  } catch (error) {
    logger.error(error, 'Failed to get trending creators');
    throw error;
  }
};

// Get popular campaigns
export const getPopularCampaigns = async (limit = 10) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      take: limit,
      where: { status: 'active' },
      orderBy: { budget: 'desc' },
      include: {
        _count: {
          select: { applications: true },
        },
      },
    });

    return campaigns;
  } catch (error) {
    logger.error(error, 'Failed to get popular campaigns');
    throw error;
  }
};

// Get platform growth metrics
export const getGrowthMetrics = async (days = 30) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const newUsers = await prisma.user.count({
      where: { createdAt: { gte: startDate } },
    });

    const newCampaigns = await prisma.campaign.count({
      where: { createdAt: { gte: startDate } },
    });

    const newApplications = await prisma.application.count({
      where: { submittedAt: { gte: startDate } },
    });

    const newPayments = await prisma.payment.aggregate({
      where: {
        createdAt: { gte: startDate },
        status: 'completed',
      },
      _sum: { amount: true },
      _count: { id: true },
    });

    return {
      period: `${days} days`,
      newUsers,
      newCampaigns,
      newApplications,
      newPayments: newPayments._count.id,
      newRevenue: newPayments._sum.amount || 0,
    };
  } catch (error) {
    logger.error(error, 'Failed to get growth metrics');
    throw error;
  }
};
