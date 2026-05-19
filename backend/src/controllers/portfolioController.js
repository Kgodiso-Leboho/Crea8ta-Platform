import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { uploadImage, deleteImage } from '../services/storageService.js';

export const addPortfolioItem = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { title, description, link, platform, engagement } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'creator') {
    throw new AppError('Only creators can add portfolio items', 403);
  }

  let imageUrl = null;

  if (req.file) {
    const uploadResult = await uploadImage(req.file, 'cre8ta/portfolio');
    if (!uploadResult.success) {
      throw new AppError(uploadResult.error, 500);
    }
    imageUrl = uploadResult.url;
  }

  const item = await prisma.portfolioItem.create({
    data: {
      creatorId: userId,
      title,
      description,
      imageUrl,
      link,
      platform,
      engagement: engagement ? parseFloat(engagement) : null,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Portfolio item added successfully',
    data: { item },
  });
});

export const getCreatorPortfolio = asyncHandler(async (req, res) => {
  const { creatorId } = req.params;

  const portfolio = await prisma.portfolioItem.findMany({
    where: { creatorId },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: { portfolio },
  });
});

export const getMyPortfolio = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (user.role !== 'creator') {
    throw new AppError('Only creators have portfolios', 403);
  }

  const portfolio = await prisma.portfolioItem.findMany({
    where: { creatorId: userId },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: { portfolio },
  });
});

export const updatePortfolioItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { userId } = req.user;
  const { title, description, link, platform, engagement } = req.body;

  const item = await prisma.portfolioItem.findUnique({
    where: { id: itemId },
  });

  if (!item || item.creatorId !== userId) {
    throw new AppError('Portfolio item not found or unauthorized', 404);
  }

  let imageUrl = item.imageUrl;

  if (req.file) {
    if (item.imageUrl) {
      const publicId = item.imageUrl.split('/').pop().split('.')[0];
      await deleteImage(`cre8ta/portfolio/${publicId}`);
    }

    const uploadResult = await uploadImage(req.file, 'cre8ta/portfolio');
    if (!uploadResult.success) {
      throw new AppError(uploadResult.error, 500);
    }
    imageUrl = uploadResult.url;
  }

  const updated = await prisma.portfolioItem.update({
    where: { id: itemId },
    data: {
      ...(title && { title }),
      ...(description && { description }),
      ...(link && { link }),
      ...(platform && { platform }),
      ...(engagement !== undefined && { engagement: parseFloat(engagement) }),
      ...(imageUrl && { imageUrl }),
    },
  });

  res.json({
    success: true,
    message: 'Portfolio item updated successfully',
    data: { item: updated },
  });
});

export const deletePortfolioItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { userId } = req.user;

  const item = await prisma.portfolioItem.findUnique({
    where: { id: itemId },
  });

  if (!item || item.creatorId !== userId) {
    throw new AppError('Portfolio item not found or unauthorized', 404);
  }

  if (item.imageUrl) {
    const publicId = item.imageUrl.split('/').pop().split('.')[0];
    await deleteImage(`cre8ta/portfolio/${publicId}`);
  }

  await prisma.portfolioItem.delete({
    where: { id: itemId },
  });

  res.json({
    success: true,
    message: 'Portfolio item deleted successfully',
  });
});
