import logger from '../config/logger.js';
import prisma from '../config/database.js';
import { NOTIFICATION_TYPES } from '../utils/constants.js';

export const createNotification = async (userId, type, title, message, relatedId = null) => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        relatedId,
      },
    });

    return notification;
  } catch (error) {
    logger.error(error, 'Failed to create notification');
    return null;
  }
};

export const getNotifications = async (userId, unreadOnly = false) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly && { read: false }),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return notifications;
  } catch (error) {
    logger.error(error, 'Failed to get notifications');
    return [];
  }
};

export const markNotificationAsRead = async (notificationId, userId) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        read: true,
        readAt: new Date(),
      },
    });

    return notification;
  } catch (error) {
    logger.error(error, 'Failed to mark notification as read');
    return null;
  }
};

export const markAllNotificationsAsRead = async (userId) => {
  try {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: {
        read: true,
        readAt: new Date(),
      },
    });

    return true;
  } catch (error) {
    logger.error(error, 'Failed to mark all notifications as read');
    return false;
  }
};

export const deleteNotification = async (notificationId, userId) => {
  try {
    await prisma.notification.delete({
      where: { id: notificationId },
    });

    return true;
  } catch (error) {
    logger.error(error, 'Failed to delete notification');
    return false;
  }
};

// Trigger notifications for common events
export const notifyApplicationReceived = async (brandId, creatorName, campaignTitle, applicationId) => {
  return createNotification(
    brandId,
    NOTIFICATION_TYPES.APPLICATION_RECEIVED,
    'New Application',
    `${creatorName} applied to your campaign "${campaignTitle}"`,
    applicationId
  );
};

export const notifyApplicationApproved = async (creatorId, campaignTitle, applicationId) => {
  return createNotification(
    creatorId,
    NOTIFICATION_TYPES.APPLICATION_APPROVED,
    'Application Approved',
    `Your application for "${campaignTitle}" has been approved!`,
    applicationId
  );
};

export const notifyApplicationRejected = async (creatorId, campaignTitle, applicationId) => {
  return createNotification(
    creatorId,
    NOTIFICATION_TYPES.APPLICATION_REJECTED,
    'Application Rejected',
    `Your application for "${campaignTitle}" has been declined.`,
    applicationId
  );
};

export const notifyPaymentReceived = async (creatorId, amount, campaignTitle) => {
  return createNotification(
    creatorId,
    NOTIFICATION_TYPES.PAYMENT_RECEIVED,
    'Payment Received',
    `You received R${amount.toFixed(2)} for "${campaignTitle}"`,
    null
  );
};

export const notifyNewMessage = async (receiverId, senderName) => {
  return createNotification(
    receiverId,
    NOTIFICATION_TYPES.MESSAGE_RECEIVED,
    'New Message',
    `${senderName} sent you a message`,
    null
  );
};
