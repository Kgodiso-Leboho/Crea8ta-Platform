import { Router } from 'express';
import * as messageController from '../controllers/messageController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateRequest, messageSchema } from '../middleware/validation.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Get conversation threads
router.get('/threads', messageController.getConversationThreads);

// Get unread count
router.get('/unread', messageController.getUnreadCount);

// Get messages with a specific user
router.get('/:otherUserId', messageController.getMessages);

// Send message
router.post('/:receiverId/send', validateRequest(messageSchema), messageController.sendMessage);

// Mark message as read
router.put('/:messageId/read', messageController.markMessageAsRead);

export default router;
