import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import prisma from './config/database.js';
import { httpLogger } from './config/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './config/rateLimiter.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import campaignRoutes from './routes/campaigns.js';
import applicationRoutes from './routes/applications.js';
import messageRoutes from './routes/messages.js';
import paymentRoutes from './routes/payments.js';
import portfolioRoutes from './routes/portfolio.js';
import analyticsRoutes from './routes/analytics.js';
import aiRoutes from './routes/ai.js';

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

const allowedOrigins = [
  'https://cre8ta-platform.vercel.app',
  'https://cre8ta.co.za',
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.CLIENT_URL?.replace(/\/$/, ''),
  process.env.CORS_ORIGIN?.replace(/\/$/, ''),
  process.env.FRONTEND_URL?.replace(/\/$/, ''),
  process.env.FRONTEND_PRODUCTION_URL?.replace(/\/$/, ''),
].filter(Boolean);

const vercelPreviewRegex =
  /^https:\/\/cre8ta-platform-[a-z0-9-]+-kgodisos-projects\.vercel\.app$/;

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || vercelPreviewRegex.test(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Cre8ta-Signature'],
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(httpLogger);

// Capture raw body for webhook HMAC verification while capping payload size safely
app.use(
  express.json({
    limit: '2mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);
app.use(express.urlencoded({ limit: '2mb', extended: true }));

app.use('/api/', generalLimiter);

async function healthCheck(_req, res) {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({
      status: 'OK',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      status: 'DEGRADED',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
}

app.get('/health', healthCheck);
app.get('/api/health', healthCheck);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
  });
});

app.use(errorHandler);

export default app;