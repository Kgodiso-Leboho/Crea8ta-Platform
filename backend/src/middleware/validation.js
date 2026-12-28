import { z } from 'zod';
import logger from '../config/logger.js';

const safeHttpUrl = z
  .string()
  .trim()
  .refine((val) => {
    if (!val) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Must be a valid http:// or https:// URL');

const validDateString = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Must be a valid date');

export const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['creator', 'brand'], { message: 'Role must be either creator or brand' }),
  companyName: z.string().trim().min(2).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  bio: z.string().max(1000).optional(),
  location: z.string().max(200).optional(),
  avatarUrl: safeHttpUrl.optional(),
});

export const creatorProfileSchema = z.object({
  niches: z.array(z.string().trim().min(1)).optional(),
  socialLinks: z.record(z.string()).optional(),
  monthlyViews: z.number().nonnegative().optional(),
  avgRate: z.number().nonnegative().optional(),
});

export const brandProfileSchema = z.object({
  companyName: z.string().trim().min(2).optional(),
  website: safeHttpUrl.optional(),
  industry: z.string().max(120).optional(),
  foundedYear: z.number().int().min(1900).max(2100).optional(),
});

export const campaignSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters'),
  description: z.string().trim().min(10).optional(),
  budget: z.coerce.number().positive('Budget must be positive'),
  category: z.string().trim().min(1),
  platform: z.string().trim().min(1),
  niche: z.string().trim().optional(),
  deliverables: z.coerce.number().int().positive(),
  requirements: z.array(z.string().trim().min(1)).optional(),
  deadline: validDateString,
  startDate: validDateString.optional(),
  endDate: validDateString.optional(),
  maxCreators: z.coerce.number().int().positive().optional(),
  status: z.enum(['draft', 'active']).optional(),
});

export const applicationSchema = z.object({
  proposal: z.string().max(2000).optional(),
  pitch: z.string().max(2000).optional(),
  proposedRate: z.coerce.number().positive('Rate must be positive').optional(),
});

export const applicationStatusSchema = z.object({
  status: z.enum(['pending', 'accepted', 'rejected', 'declined']),
  feedback: z.string().max(1000).optional(),
});

export const messageSchema = z.object({
  content: z.string().trim().min(1, 'Message cannot be empty').max(5000),
});

export const passwordResetSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
});

export const newPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required').optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const aiGenerateSchema = z.object({
  toolType: z.enum(['caption', 'idea', 'profile', 'pitch']),
  prompt: z.string().trim().min(1, 'Prompt is required').max(2000, 'Prompt must be 2,000 characters or fewer'),
  platform: z.string().trim().max(50).optional(),
  tone: z.string().trim().max(50).optional(),
});

export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      const validated = schema.parse(req.body);
      req.validatedData = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.warn({ issues: error.errors }, 'Request validation failed');
        return res.status(400).json({
          success: false,
          error: error.errors[0]?.message || 'Validation error',
          errors: error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
};

export const listQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('asc'),
});

export const validateQueryParams = (schema) => {
  return (req, res, next) => {
    try {
      const validated = schema.parse(req.query);
      req.queryParams = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid query parameters',
          errors: error.errors,
        });
      }
      next(error);
    }
  };
};
