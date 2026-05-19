import dotenv from 'dotenv';
import app from './src/app.js';
import logger from './src/config/logger.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Start server
const server = app.listen(PORT, () => {
  logger.info(`
    Cre8ta Backend Server                                                     
    Environment: ${NODE_ENV.toUpperCase().padEnd(25)}
    Port: ${PORT.toString().padEnd(37)}
    URL: http://localhost:${PORT.toString().padEnd(27)}
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(err, 'Unhandled Promise Rejection');
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error(err, 'Uncaught Exception');
  process.exit(1);
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

export default server;
