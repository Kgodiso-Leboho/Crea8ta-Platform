import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || 10);

export const hashPassword = async (password) => {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
};

export const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

export const generateVerificationToken = () => {
  return uuidv4();
};

export const generateResetToken = () => {
  return uuidv4();
};

export const isTokenExpired = (expiresAt) => {
  return new Date() > new Date(expiresAt);
};

export const formatPaginationParams = (page, limit) => {
  const skip = (Math.max(1, parseInt(page) || 1) - 1) * Math.max(1, parseInt(limit) || 10);
  const take = Math.max(1, Math.min(100, parseInt(limit) || 10)); // Max 100 items per page

  return { skip, take };
};

export const successResponse = (data = null, message = 'Success', statusCode = 200) => {
  return {
    success: true,
    statusCode,
    message,
    data,
  };
};

export const errorResponse = (message = 'Error', error = null, statusCode = 500) => {
  return {
    success: false,
    statusCode,
    message,
    error,
  };
};

export const validateFileUpload = (file, allowedMimes = ['image/jpeg', 'image/png', 'image/webp'], maxSize = 5 * 1024 * 1024) => {
  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  if (!allowedMimes.includes(file.mimetype)) {
    return { valid: false, error: `File type not allowed. Allowed types: ${allowedMimes.join(', ')}` };
  }

  if (file.size > maxSize) {
    return { valid: false, error: `File size exceeds maximum limit of ${maxSize / 1024 / 1024}MB` };
  }

  return { valid: true };
};

export const sanitizeUser = (user) => {
  const { passwordHash, resetToken, verificationToken, ...sanitized } = user;
  return sanitized;
};

export const getPaginationInfo = (total, skip, take) => {
  const page = Math.floor(skip / take) + 1;
  const pages = Math.ceil(total / take);

  return {
    page,
    limit: take,
    total,
    pages,
  };
};

export const generatePaginationLink = (baseUrl, page, limit) => {
  const url = new URL(baseUrl);
  url.searchParams.set('page', page);
  url.searchParams.set('limit', limit);
  return url.toString();
};
