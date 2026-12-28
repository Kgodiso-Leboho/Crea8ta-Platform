import prisma from '../config/database.js';
import { generateTokens, verifyRefreshToken } from '../config/auth.js';
import {
  hashPassword,
  comparePassword,
  generateVerificationToken,
  generateResetToken,
  sanitizeUser,
} from '../utils/helpers.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/emailService.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { email, password, name, role, companyName } = req.validatedData;
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await hashPassword(password);
  const verificationToken = generateVerificationToken();

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      name,
      role,
      verificationToken,
      ...(role === 'creator' && {
        creatorProfile: {
          create: {},
        },
      }),
      ...(role === 'brand' && {
        brandProfile: {
          create: {
            companyName: companyName || name,
          },
        },
      }),
    },
    include: {
      creatorProfile: true,
      brandProfile: true,
    },
  });

  if (process.env.ENABLE_EMAIL_VERIFICATION === 'true') {
    await sendVerificationEmail(normalizedEmail, verificationToken);
  }

  const { accessToken, refreshToken } = generateTokens(user.id, user.role);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedData;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      creatorProfile: true,
      brandProfile: true,
    },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const passwordMatch = await comparePassword(password, user.passwordHash);
  if (!passwordMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user.id, user.role);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    },
  });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.body?.refreshToken;
  if (!token || typeof token !== 'string') {
    throw new AppError('Refresh token required', 400);
  }

  const decoded = verifyRefreshToken(token);
  if (!decoded || !decoded.userId) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const tokens = generateTokens(user.id, user.role);

  res.json({
    success: true,
    message: 'Token refreshed',
    data: tokens,
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const token = typeof req.params?.token === 'string' ? req.params.token.trim() : '';

  if (!token || token.length > 128) {
    throw new AppError('Invalid verification token', 400);
  }

  const user = await prisma.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    throw new AppError('Invalid or already used verification token', 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      verified: true,
      emailVerified: new Date(),
      verificationToken: null,
    },
  });

  res.json({
    success: true,
    message: 'Email verified successfully',
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError('Authentication required', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.verified || user.emailVerified) {
    return res.json({
      success: true,
      message: 'Your email address is already verified',
    });
  }

  const verificationToken = generateVerificationToken();

  await prisma.user.update({
    where: { id: user.id },
    data: { verificationToken },
  });

  const emailResult = await sendVerificationEmail(user.email, verificationToken);

  if (!emailResult?.success) {
    const isUnconfigured = emailResult?.message === 'Email service not configured';
    throw new AppError(
      isUnconfigured
        ? 'Email delivery is not configured on the server yet. Please configure SMTP or Resend settings.'
        : 'Could not deliver the verification email right now. Please check your SMTP settings in Render logs and try again.',
      503
    );
  }

  res.json({
    success: true,
    message: `Verification link sent to ${user.email}`,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.validatedData.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return res.json({
      success: true,
      message: 'If an account exists with this email, a reset link has been sent',
    });
  }

  const resetToken = generateResetToken();
  const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken,
      resetTokenExpires,
    },
  });

  await sendPasswordResetEmail(normalizedEmail, resetToken);

  res.json({
    success: true,
    message: 'If an account exists with this email, a reset link has been sent',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  if (!token || typeof token !== 'string') {
    throw new AppError('Reset token required', 400);
  }

  const user = await prisma.user.findFirst({
    where: { resetToken: token },
  });

  if (!user) {
    throw new AppError('Invalid reset token', 400);
  }

  if (!user.resetTokenExpires || user.resetTokenExpires < new Date()) {
    throw new AppError('Reset token has expired', 400);
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpires: null,
    },
  });

  res.json({
    success: true,
    message: 'Password reset successful',
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful',
  });
});
