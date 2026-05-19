import { z } from 'zod';
import logger from '../config/logger.js';

// Validation schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['creator', 'brand'], { message: 'Role must be either creator or brand' }),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().max(500).optional(),
  location: z.string().optional(),
  avatarUrl: z.string().url().optional(),
});

export const creatorProfileSchema = z.object({
  niches: z.array(z.string()).optional(),
  socialLinks: z.record(z.string()).optional(),
  monthlyViews: z.number().optional(),
  avgRate: z.number().optional(),
});

export const brandProfileSchema = z.object({
  companyName: z.string().min(2),
  website: z.string().url().optional(),
  industry: z.string().optional(),
  foundedYear: z.number().optional(),
});

export const campaignSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10).optional(),
  budget: z.number().positive('Budget must be positive'),
  category: z.string(),
  platform: z.string(),
  niche: z.string().optional(),
  deliverables: z.number().int().positive(),
  requirements: z.array(z.string()).optional(),
  deadline: z.string().datetime(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  maxCreators: z.number().int().positive().optional(),
});

export const applicationSchema = z.object({
  proposal: z.string().max(1000).optional(),
  proposedRate: z.number().positive('Rate must be positive'),
});

export const messageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(5000),
});

export const passwordResetSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const newPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Validation middleware factory
export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      const validated = schema.parse(req.body);
      req.validatedData = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.error(error, 'Validation error');
        return res.status(400).json({
          success: false,
          error: 'Validation error',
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

// Query validation for lists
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
