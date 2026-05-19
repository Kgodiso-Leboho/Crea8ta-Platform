import { PrismaClient } from '@prisma/client';
import pino from 'pino';

const logger = pino();

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'warn' },
  ],
});

// Log slow queries
prisma.$on('query', (e) => {
  if (e.duration > 5000) {
    logger.warn(`Slow query detected: ${e.query} (${e.duration}ms)`);
  }
});

prisma.$on('error', (e) => {
  logger.error(e, 'Prisma error');
});

// Handle disconnection
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default prisma;
