import prisma from '../config/database.js';
import logger from '../config/logger.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { formatPaginationParams, getPaginationInfo } from '../utils/helpers.js';

// Get conversation threads
export const getConversationThreads = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page, limit } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  // Get unique conversations (both sent and received)
  const sentTo = await prisma.message.findMany({
    where: { senderId: userId },
    distinct: ['receiverId'],
    select: { receiverId: true },
    take: 1000, // Limit for performance
  });

  const receivedFrom = await prisma.message.findMany({
    where: { receiverId: userId },
    distinct: ['senderId'],
    select: { senderId: true },
    take: 1000,
  });

  // Merge unique user IDs
  const userIds = new Set([
    ...sentTo.map((m) => m.receiverId),
    ...receivedFrom.map((m) => m.senderId),
  ]);

  // Get thread preview for each conversation
  const threads = await Promise.all(
    Array.from(userIds).slice(skip, skip + take).map(async (otherUserId) => {
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: userId },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          sender: { select: { id: true, name: true, avatarUrl: true } },
          receiver: { select: { id: true, name: true, avatarUrl: true } },
        },
      });

      return messages[0] || null;
    })
  );

  const total = userIds.size;
  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: { threads: threads.filter(Boolean) },
    pagination,
  });
});

// Get messages between users
export const getMessages = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { otherUserId } = req.params;
  const { page, limit } = req.query;
  const { skip, take } = formatPaginationParams(page, limit);

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId },
        ],
      },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'asc' },
      skip,
      take,
    }),
    prisma.message.count({
      where: {
        OR: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId },
        ],
      },
    }),
  ]);

  // Mark messages as read
  await prisma.message.updateMany({
    where: {
      senderId: otherUserId,
      receiverId: userId,
      status: 'sent',
    },
    data: {
      status: 'read',
      readAt: new Date(),
    },
  });

  const pagination = getPaginationInfo(total, skip, take);

  res.json({
    success: true,
    data: { messages },
    pagination,
  });
});

// Send message
export const sendMessage = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { receiverId } = req.params;
  const { content } = req.validatedData;

  // Verify receiver exists
  const receiver = await prisma.user.findUnique({
    where: { id: receiverId },
  });

  if (!receiver) {
    throw new AppError('Recipient not found', 404);
  }

  // Can't message yourself
  if (userId === receiverId) {
    throw new AppError('Cannot message yourself', 400);
  }

  const message = await prisma.message.create({
    data: {
      senderId: userId,
      receiverId,
      content,
      status: 'delivered',
    },
    include: {
      sender: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: { message },
  });
});

// Mark message as read
export const markMessageAsRead = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { userId } = req.user;

  const message = await prisma.message.findUnique({
    where: { id: messageId },
  });

  if (!message) {
    throw new AppError('Message not found', 404);
  }

  if (message.receiverId !== userId) {
    throw new AppError('Unauthorized', 403);
  }

  const updated = await prisma.message.update({
    where: { id: messageId },
    data: {
      status: 'read',
      readAt: new Date(),
    },
  });

  res.json({
    success: true,
    message: 'Message marked as read',
    data: { message: updated },
  });
});

// Get unread message count
export const getUnreadCount = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const unreadCount = await prisma.message.count({
    where: {
      receiverId: userId,
      status: { in: ['sent', 'delivered'] },
    },
  });

  res.json({
    success: true,
    data: { unreadCount },
  });
});
