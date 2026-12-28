import logger from '../config/logger.js';

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || 'Internal Server Error';

  if (err.name === 'CastError') {
    err = new AppError(`Resource not found: ${err.path}`, 400);
  }

  if (err.name === 'JsonWebTokenError') {
    err = new AppError('Session token is invalid, please sign in again', 401);
  }

  if (err.name === 'TokenExpiredError') {
    err = new AppError('Session token has expired, please sign in again', 401);
  }

  // Prisma database connectivity / credential / tenant errors (e.g. paused Supabase Postgres)
  if (
    err.name === 'PrismaClientInitializationError' ||
    err.code === 'P1000' ||
    err.code === 'P1001' ||
    err.code === 'P1002'
  ) {
    logger.error(err, 'Database connection failure');
    return res.status(503).json({
      success: false,
      error: 'Database service unavailable. Verify DATABASE_URL and database status.',
    });
  }

  if (err.name === 'PrismaClientValidationError') {
    logger.error(err, 'Prisma validation error');
    return res.status(400).json({
      success: false,
      error: 'Invalid request payload',
    });
  }

  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return res.status(409).json({
      success: false,
      error: `A record with this ${field} already exists`,
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      error: 'Requested record was not found',
    });
  }

  logger.error(err, 'Application error');

  const isProd = process.env.NODE_ENV === 'production';
  const safeMessage =
    isProd && err.statusCode >= 500 && !err.isOperational
      ? 'Internal Server Error'
      : err.message;

  res.status(err.statusCode).json({
    success: false,
    error: safeMessage,
    ...(!isProd && { stack: err.stack }),
  });
};

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export { AppError };
