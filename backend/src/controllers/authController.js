import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { generateTokens } from '../config/auth.js';
import { hashPassword, comparePassword, generateVerificationToken, generateResetToken, sanitizeUser } from '../utils/helpers.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/emailService.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { email, password, name, role } = req.validatedData;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await hashPassword(password);
  const verificationToken = generateVerificationToken();

  const user = await prisma.user.create({
    data: {
      email,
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
            companyName: name, // Default to user name
          },
        },
      }),
    },
  });

  if (process.env.ENABLE_EMAIL_VERIFICATION === 'true') {
    await sendVerificationEmail(email, verificationToken);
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

  const user = await prisma.user.findUnique({
    where: { email },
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
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh token required', 400);
  }

  const { userId, role } = req.user;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const tokens = generateTokens(userId, role);

  res.json({
    success: true,
    message: 'Token refreshed',
    data: tokens,
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const user = await prisma.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    throw new AppError('Invalid verification token', 400);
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

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validatedData;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return res.json({
      success: true,
      message: 'If an account exists with this email, a reset link has been sent',
    });
  }

  const resetToken = generateResetToken();
  const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken,
      resetTokenExpires,
    },
  });

  await sendPasswordResetEmail(email, resetToken);

  res.json({
    success: true,
    message: 'Password reset link sent to your email',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  if (!token) {
    throw new AppError('Reset token required', 400);
  }

  const user = await prisma.user.findFirst({
    where: { resetToken: token },
  });

  if (!user) {
    throw new AppError('Invalid reset token', 400);
  }

  if (user.resetTokenExpires < new Date()) {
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
