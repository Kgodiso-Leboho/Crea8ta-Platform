import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { initiatePayFastPayment, verifyPayment, calculateFees } from '../services/paymentService.js';
import { sendPaymentReceivedEmail } from '../services/emailService.js';
import { formatPaginationParams, getPaginationInfo } from '../utils/helpers.js';

// Initiate payment
export const initiatePayment = asyncHandler(async (req, res) => {
  const { applicationId } = req.body;
  const { userId } = req.user;

  if (!process.env.ENABLE_PAYMENTS || process.env.ENABLE_PAYMENTS !== 'true') {
    throw new AppError('Payment processing is not enabled', 503);
  }

  // Get application with related data
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      campaign: { include: { brand: true } },
      creator: true,
    },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (application.campaign.brandId !== userId) {
    throw new AppError('Only the brand owner can initiate payment', 403);
  }

  if (application.status !== 'accepted') {
    throw new AppError('Can only pay for accepted applications', 400);
  }

  // Check if payment already exists
  const existingPayment = await prisma.payment.findUnique({
    where: { applicationId },
  });

  if (existingPayment) {
    throw new AppError('Payment already exists for this application', 409);
  }

  // Calculate fees
  const { fees, netAmount } = calculateFees(application.proposedRate);

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      applicationId,
      amount: application.proposedRate,
      currency: 'ZAR',
      status: 'pending',
      paymentMethod: 'payfast',
    },
  });

  // Initiate payment with provider
  const paymentResult = await initiatePayFastPayment(
    application.proposedRate,
    payment.id,
    `${process.env.FRONTEND_URL}/campaign/${application.campaignId}`,
    `${process.env.FRONTEND_URL}/campaigns`
  );

  if (!paymentResult.success) {
    throw new AppError(paymentResult.error, 500);
  }

  res.status(201).json({
    success: true,
    message: 'Payment initiated',
    data: {
      payment,
      paymentGateway: paymentResult,
      calculations: {
        grossAmount: application.proposedRate,
        fees,
        netAmount,
      },
    },
  });
});

// Verify payment (webhook endpoint)
export const verifyPaymentWebhook = asyncHandler(async (req, res) => {
  const { paymentId, status, transactionId } = req.body;

  // Verify with payment provider
  const verification = await verifyPayment(transactionId, 'payfast');

  if (!verification.success) {
    return res.status(400).json({
      success: false,
      error: 'Payment verification failed',
    });
  }

  // Update payment record
  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: verification.status,
      transactionId,
      ...(verification.status === 'completed' && {
        releasedAt: new Date(),
      }),
    },
    include: {
      application: {
        include: {
          creator: true,
          campaign: true,
        },
      },
    },
  });

  // Create earning record if payment completed
  if (payment.status === 'completed') {
    await prisma.earning.create({
      data: {
        creatorId: payment.application.creator.id,
        amount: payment.amount,
        currency: 'ZAR',
        type: 'campaign_completion',
        referenceId: payment.id,
      },
    });

    // Send email notification
    await sendPaymentReceivedEmail(
      payment.application.creator.email,
      payment.amount,
      payment.application.campaign.title
    );
  }

  res.json({
    success: true,
    message: 'Payment verified',
    data: { payment },
  });
});

// Get creator earnings
export const getCreatorEarnings = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  // Verify user is a creator
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'creator') {
    throw new AppError('Only creators have earnings', 403);
  }

  const [totalEarnings, earnings] = await Promise.all([
    prisma.earning.aggregate({
      where: { creatorId: userId },
      _sum: { amount: true },
    }),
    prisma.earning.findMany({
      where: { creatorId: userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);

  res.json({
    success: true,
    data: {
      total: totalEarnings._sum.amount || 0,
      earnings,
      currency: 'ZAR',
    },
  });
});

// Get brand spending
export const getBrandSpending = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  // Verify user is a brand
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'brand') {
    throw new AppError('Only brands have spending data', 403);
  }

  const [totalSpent, payments] = await Promise.all([
    prisma.payment.aggregate({
      where: {
        application: {
          campaign: {
            brandId: userId,
          },
        },
        status: 'completed',
      },
      _sum: { amount: true },
    }),
    prisma.payment.findMany({
      where: {
        application: {
          campaign: {
            brandId: userId,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        application: {
          select: { creator: { select: { name: true } } },
        },
      },
    }),
  ]);

  res.json({
    success: true,
    data: {
      total: totalSpent._sum.amount || 0,
      payments,
      currency: 'ZAR',
    },
  });
});

// Get transaction history
export const getTransactionHistory = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page, limit, type } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  // Determine transaction type (earnings or payments)
  let transactions = [];
  let total = 0;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role === 'creator') {
    // Get earnings for creator
    [transactions, total] = await Promise.all([
      prisma.earning.findMany({
        where: { creatorId: userId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.earning.count({ where: { creatorId: userId } }),
    ]);
  } else if (user.role === 'brand') {
    // Get payments for brand
    [transactions, total] = await Promise.all([
      prisma.payment.findMany({
        where: {
          application: {
            campaign: { brandId: userId },
          },
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          application: {
            select: {
              creator: { select: { name: true } },
              campaign: { select: { title: true } },
            },
          },
        },
      }),
      prisma.payment.count({
        where: {
          application: {
            campaign: { brandId: userId },
          },
        },
      }),
    ]);
  }

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: {
      transactions,
      currency: 'ZAR',
    },
    pagination,
  });
});

// Get payment details
export const getPaymentDetails = asyncHandler(async (req, res) => {
  const { paymentId } = req.params;
  const { userId } = req.user;

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      application: {
        include: {
          creator: { select: { id: true, name: true, email: true } },
          campaign: { select: { id: true, title: true, brandId: true } },
        },
      },
    },
  });

  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  // Verify access
  if (
    payment.application.creator.id !== userId &&
    payment.application.campaign.brandId !== userId
  ) {
    throw new AppError('Unauthorized', 403);
  }

  res.json({
    success: true,
    data: { payment },
  });
});
