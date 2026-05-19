import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { formatPaginationParams, sanitizeUser, getPaginationInfo } from '../utils/helpers.js';
import { uploadImage, deleteImage } from '../services/storageService.js';

export const getCurrentProfile = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      creatorProfile: true,
      brandProfile: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { name, bio, location, avatarUrl } = req.validatedData;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(name && { name }),
      ...(bio && { bio }),
      ...(location && { location }),
      ...(avatarUrl && { avatarUrl }),
    },
    include: {
      creatorProfile: true,
      brandProfile: true,
    },
  });

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: sanitizeUser(user),
    },
  });
});

export const updateCreatorProfile = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { niches, socialLinks, monthlyViews, avgRate } = req.validatedData;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'creator') {
    throw new AppError('Only creators can update creator profile', 403);
  }

  const profile = await prisma.creatorProfile.update({
    where: { userId },
    data: {
      ...(niches && { niches }),
      ...(socialLinks && { socialLinks }),
      ...(monthlyViews && { monthlyViews }),
      ...(avgRate && { avgRate }),
    },
  });

  res.json({
    success: true,
    message: 'Creator profile updated',
    data: { profile },
  });
});

export const updateBrandProfile = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { companyName, website, industry, foundedYear } = req.validatedData;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'brand') {
    throw new AppError('Only brands can update brand profile', 403);
  }

  const profile = await prisma.brandProfile.update({
    where: { userId },
    data: {
      ...(companyName && { companyName }),
      ...(website && { website }),
      ...(industry && { industry }),
      ...(foundedYear && { foundedYear }),
    },
  });

  res.json({
    success: true,
    message: 'Brand profile updated',
    data: { profile },
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      creatorProfile: true,
      brandProfile: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: { user: sanitizeUser(user) },
  });
});

export const listCreators = asyncHandler(async (req, res) => {
  const { page, limit, niche, minFollowers, maxFollowers, location, sort } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    role: 'creator',
    ...(location && { location }),
  };

  // Apply filters for creator profile
  if (niche || minFollowers || maxFollowers) {
    where.creatorProfile = {};
    if (niche) {
      where.creatorProfile.niches = { hasSome: [niche] };
    }
    if (minFollowers) {
      where.creatorProfile.followers = { gte: parseInt(minFollowers) };
    }
    if (maxFollowers) {
      where.creatorProfile.followers = { lte: parseInt(maxFollowers) };
    }
  }

  const [creators, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { creatorProfile: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: {
      creators: creators.map(sanitizeUser),
    },
    pagination,
  });
});

export const listBrands = asyncHandler(async (req, res) => {
  const { page, limit, industry, verified } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    role: 'brand',
    ...(industry && { brandProfile: { industry } }),
    ...(verified === 'true' && { verified: true }),
  };

  const [brands, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { brandProfile: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: {
      brands: brands.map(sanitizeUser),
    },
    pagination,
  });
});

export const getCreatorProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      creatorProfile: {
        include: {
          portfolioItems: true,
        },
      },
    },
  });

  if (!user || user.role !== 'creator') {
    throw new AppError('Creator not found', 404);
  }

  res.json({
    success: true,
    data: { user: sanitizeUser(user) },
  });
});

export const getBrandProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      brandProfile: true,
    },
  });

  if (!user || user.role !== 'brand') {
    throw new AppError('Brand not found', 404);
  }

  res.json({
    success: true,
    data: { user: sanitizeUser(user) },
  });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  if (!req.file) {
    throw new AppError('No file provided', 400);
  }

  const result = await uploadImage(req.file, 'cre8ta/avatars');

  if (!result.success) {
    throw new AppError(result.error, 500);
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: result.url },
  });

  res.json({
    success: true,
    message: 'Avatar uploaded successfully',
    data: {
      user: sanitizeUser(user),
      imageUrl: result.url,
    },
  });
});
