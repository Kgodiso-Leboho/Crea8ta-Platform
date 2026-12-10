import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import logger, { httpLogger } from './config/logger.js';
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

const app = express();

app.set('trust proxy', 1);

const allowedOrigins = [
  'https://cre8ta-platform.vercel.app',
  'https://cre8ta.co.za',
  'http://localhost:5173',
  process.env.CLIENT_URL?.replace(/\/$/, ''),
  process.env.CORS_ORIGIN?.replace(/\/$/, ''),
  process.env.FRONTEND_PRODUCTION_URL?.replace(/\/$/, ''),
].filter(Boolean);

const vercelPreviewRegex =
  /^https:\/\/cre8ta-platform-[a-z0-9]+-kgodisos-projects\.vercel\.app$/;

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin) || vercelPreviewRegex.test(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(httpLogger);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/api/', generalLimiter);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
  });
});

app.use(errorHandler);

export default app;