import { Router } from 'express';
import { generateAIContent } from '../controllers/aiController.js';
import { aiLimiter } from '../config/rateLimiter.js';
import { validateRequest, aiGenerateSchema } from '../middleware/validation.js';

const router = Router();

router.post('/generate', aiLimiter, validateRequest(aiGenerateSchema), generateAIContent);

export default router;
