import prisma from '../config/database.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { formatPaginationParams, sanitizeUser, getPaginationInfo } from '../utils/helpers.js';
import { uploadImage } from '../services/storageService.js';

export const getCurrentProfile = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      creatorProfile: true,
      brandProfile: true,
      portfolio: true,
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

  const data = {};
  if (name !== undefined) data.name = name;
  if (bio !== undefined) data.bio = bio;
  if (location !== undefined) data.location = location;
  if (avatarUrl !== undefined) data.avatarUrl = avatarUrl || null;

  const user = await prisma.user.update({
    where: { id: userId },
    data,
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

  if (!user || user.role !== 'creator') {
    throw new AppError('Only creators can update creator profile', 403);
  }

  const data = {};
  if (niches !== undefined) data.niches = niches;
  if (socialLinks !== undefined) data.socialLinks = socialLinks;
  if (monthlyViews !== undefined) data.monthlyViews = monthlyViews;
  if (avgRate !== undefined) data.avgRate = avgRate;

  const profile = await prisma.creatorProfile.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      ...data,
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

  if (!user || user.role !== 'brand') {
    throw new AppError('Only brands can update brand profile', 403);
  }

  const data = {};
  if (companyName !== undefined) data.companyName = companyName;
  if (website !== undefined) data.website = website || null;
  if (industry !== undefined) data.industry = industry;
  if (foundedYear !== undefined) data.foundedYear = foundedYear;

  const profile = await prisma.brandProfile.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      companyName: companyName || user.name,
      ...data,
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
      portfolio: true,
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
  const { page, limit, niche, minFollowers, maxFollowers, location } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const where = {
    role: 'creator',
    ...(location && { location: { contains: String(location), mode: 'insensitive' } }),
  };

  const parsedMin = minFollowers !== undefined ? parseInt(String(minFollowers), 10) : NaN;
  const parsedMax = maxFollowers !== undefined ? parseInt(String(maxFollowers), 10) : NaN;
  const hasMin = Number.isFinite(parsedMin) && parsedMin >= 0;
  const hasMax = Number.isFinite(parsedMax) && parsedMax >= 0;

  if (niche || hasMin || hasMax) {
    where.creatorProfile = {};
    if (niche) {
      where.creatorProfile.niches = { hasSome: [String(niche)] };
    }
    if (hasMin || hasMax) {
      where.creatorProfile.followers = {
        ...(hasMin && { gte: parsedMin }),
        ...(hasMax && { lte: parsedMax }),
      };
    }
  }

  const [creators, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { creatorProfile: true, portfolio: true },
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
    ...(industry && { brandProfile: { industry: String(industry) } }),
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

  // Fixed: portfolio is a relation on User; portfolioItems is a Json scalar on CreatorProfile
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      creatorProfile: true,
      portfolio: true,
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
    include: {
      creatorProfile: true,
      brandProfile: true,
    },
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
