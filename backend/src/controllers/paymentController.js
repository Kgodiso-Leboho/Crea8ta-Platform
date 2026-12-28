import crypto from 'node:crypto';
import prisma from '../config/database.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { initiatePayFastPayment, verifyPayment, calculateFees } from '../services/paymentService.js';
import { sendPaymentReceivedEmail } from '../services/emailService.js';
import { formatPaginationParams, getPaginationInfo } from '../utils/helpers.js';

function verifyWebhookHmac(rawPayload, signatureHeader) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!secret || !signatureHeader) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawPayload).digest('hex');
  const providedBuf = Buffer.from(String(signatureHeader).trim(), 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export const initiatePayment = asyncHandler(async (req, res) => {
  const { applicationId } = req.body;
  const { userId } = req.user;

  if (process.env.ENABLE_PAYMENTS !== 'true') {
    throw new AppError('Payment processing is not enabled', 503);
  }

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

  const existingPayment = await prisma.payment.findUnique({
    where: { applicationId },
  });

  if (existingPayment) {
    throw new AppError('Payment already exists for this application', 409);
  }

  const { fees, netAmount } = calculateFees(application.proposedRate);

  const payment = await prisma.payment.create({
    data: {
      applicationId,
      amount: application.proposedRate,
      currency: 'ZAR',
      status: 'pending',
      paymentMethod: 'payfast',
    },
  });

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

// Verify payment webhook (fail-closed HMAC signature + idempotent earning credit)
export const verifyPaymentWebhook = asyncHandler(async (req, res) => {
  const signature = req.header('x-cre8ta-signature');
  const rawPayload = req.rawBody || JSON.stringify(req.body ?? {});

  if (!verifyWebhookHmac(rawPayload, signature)) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or missing webhook signature',
    });
  }

  const { paymentId, transactionId } = req.body ?? {};
  if (!paymentId || !transactionId) {
    return res.status(400).json({
      success: false,
      error: 'paymentId and transactionId are required',
    });
  }

  const verification = await verifyPayment(transactionId, 'payfast');
  if (!verification.success) {
    return res.status(400).json({
      success: false,
      error: 'Payment verification failed',
    });
  }

  const existing = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      application: {
        include: {
          creator: true,
          campaign: true,
        },
      },
    },
  });

  if (!existing) {
    throw new AppError('Payment not found', 404);
  }

  if (existing.status === 'completed') {
    return res.json({
      success: true,
      idempotent: true,
      message: 'Payment already completed',
      data: { payment: existing },
    });
  }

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

  if (payment.status === 'completed') {
    const existingEarning = await prisma.earning.findFirst({
      where: { referenceId: payment.id, type: 'campaign_completion' },
    });

    if (!existingEarning) {
      await prisma.earning.create({
        data: {
          creatorId: payment.application.creator.id,
          amount: payment.amount,
          currency: 'ZAR',
          type: 'campaign_completion',
          referenceId: payment.id,
        },
      });

      sendPaymentReceivedEmail(
        payment.application.creator.email,
        payment.amount,
        payment.application.campaign.title
      ).catch(() => undefined);
    }
  }

  res.json({
    success: true,
    message: 'Payment verified',
    data: { payment },
  });
});

export const getCreatorEarnings = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'creator') {
    throw new AppError('Only creators have earnings', 403);
  }

  const [earnings, payments] = await Promise.all([
    prisma.earning.findMany({
      where: { creatorId: userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.payment.findMany({
      where: { application: { creatorId: userId } },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        application: {
          include: {
            campaign: {
              select: { title: true, brand: { select: { name: true, brandProfile: true } } },
            },
          },
        },
      },
    }),
  ]);

  const paid = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
  const pending = payments
    .filter((p) => p.status === 'pending' || p.status === 'processing')
    .reduce((sum, p) => sum + p.amount, 0);

  const transactions = payments.map((p) => ({
    id: p.id,
    brandName:
      p.application.campaign.brand.brandProfile?.companyName || p.application.campaign.brand.name,
    campaignTitle: p.application.campaign.title,
    amount: p.amount,
    status: p.status === 'completed' ? 'paid' : 'pending',
    date: p.createdAt.toISOString().slice(0, 10),
    reference: p.reference || p.id.slice(0, 10).toUpperCase(),
  }));

  res.json({
    success: true,
    data: {
      total: paid + pending,
      summary: {
        totalEarned: paid + pending,
        paid,
        pending,
      },
      transactions,
      earnings,
      currency: 'ZAR',
    },
  });
});

// Withdraw pending funds (Creator only)
export const withdrawPendingFunds = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'creator') {
    throw new AppError('Only creators can withdraw funds', 403);
  }

  const pendingPayments = await prisma.payment.findMany({
    where: {
      application: { creatorId: userId },
      status: 'pending',
    },
  });

  if (pendingPayments.length === 0) {
    throw new AppError('No pending funds available to withdraw', 400);
  }

  const totalAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  const now = new Date();

  await prisma.$transaction([
    prisma.payment.updateMany({
      where: { id: { in: pendingPayments.map((p) => p.id) } },
      data: { status: 'completed', releasedAt: now },
    }),
    prisma.earning.create({
      data: {
        creatorId: userId,
        amount: totalAmount,
        currency: 'ZAR',
        type: 'withdrawal',
        referenceId: `EFT-${Date.now()}`,
      },
    }),
  ]);

  res.json({
    success: true,
    message: `Withdrawal of R${totalAmount.toLocaleString()} initiated via EFT`,
    data: {
      settledAmount: totalAmount,
      settledCount: pendingPayments.length,
      currency: 'ZAR',
    },
  });
});

export const getBrandSpending = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'brand') {
    throw new AppError('Only brands have spending data', 403);
  }

  const [totalSpent, payments] = await Promise.all([
    prisma.payment.aggregate({
      where: {
        application: { campaign: { brandId: userId } },
        status: 'completed',
      },
      _sum: { amount: true },
    }),
    prisma.payment.findMany({
      where: { application: { campaign: { brandId: userId } } },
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

export const getTransactionHistory = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page, limit } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  let transactions = [];
  let total = 0;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === 'creator') {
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
    [transactions, total] = await Promise.all([
      prisma.payment.findMany({
        where: { application: { campaign: { brandId: userId } } },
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
        where: { application: { campaign: { brandId: userId } } },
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
