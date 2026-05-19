# Cre8ta Backend - Deployment Guide

This guide provides comprehensive instructions for deploying the Cre8ta backend to various hosting platforms.

## Prerequisites

- Node.js v20 or higher
- PostgreSQL database
- Git repository
- Domain name (optional but recommended)
- SSL certificate (for HTTPS)

## Table of Contents

1. [Local Development Setup](#local-development-setup)
2. [Deployment Platforms](#deployment-platforms)
3. [Database Setup](#database-setup)
4. [Environment Configuration](#environment-configuration)
5. [Performance Optimization](#performance-optimization)
6. [Monitoring & Logging](#monitoring--logging)

## Local Development Setup

### Quick Start

```bash
# Clone repository
git clone <repo-url>
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Configure database in .env
# DATABASE_URL=postgresql://user:password@localhost:5432/cre8ta_db

# Run migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed

# Start development server
npm run dev
```

## Deployment Platforms

### 1. Heroku Deployment

#### Setup
```bash
# Install Heroku CLI
brew install heroku  # macOS
# or download from https://devcenter.heroku.com/articles/heroku-cli

# Login to Heroku
heroku login

# Create app
heroku create cre8ta-backend

# Set environment variables
heroku config:set \
  NODE_ENV=production \
  JWT_SECRET=your_secret_key \
  JWT_REFRESH_SECRET=your_refresh_secret \
  DATABASE_URL=your_database_url \
  --app cre8ta-backend

# Create PostgreSQL database add-on
heroku addons:create heroku-postgresql:standard-0 --app cre8ta-backend

# Deploy
git push heroku main

# Run migrations
heroku run "npm run prisma:migrate" --app cre8ta-backend

# View logs
heroku logs --tail --app cre8ta-backend
```

#### Procfile
Create `Procfile` in root:
```
web: npm start
release: npm run prisma:migrate -- --skip-generate
```

### 2. Vercel Deployment

#### Setup
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Configure serverless functions
# Create api/ directory structure for serverless deployment
```

**Note**: Vercel is optimized for Next.js but can run Express with serverless configuration.

### 3. AWS Deployment

#### Using Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p node.js-20 cre8ta-backend

# Create environment
eb create cre8ta-backend-env

# Set environment variables
eb setenv \
  NODE_ENV=production \
  JWT_SECRET=your_secret \
  DATABASE_URL=your_db_url

# Deploy
git push

# View logs
eb logs
```

#### Using EC2
1. Launch EC2 instance (Ubuntu 22.04 LTS)
2. Connect via SSH
3. Install Node.js and PostgreSQL
4. Clone repository
5. Install dependencies: `npm install --production`
6. Configure Nginx as reverse proxy
7. Use systemd service for process management

#### Using RDS for Database
1. Create RDS PostgreSQL instance
2. Configure security groups
3. Update DATABASE_URL in .env
4. Run migrations

### 4. DigitalOcean App Platform

#### Setup
```bash
# Push code to GitHub
git push origin main

# In DigitalOcean Console:
# 1. Create new App
# 2. Connect GitHub repository
# 3. Select Node.js runtime
# 4. Add environment variables
# 5. Deploy
```

#### Connection Details
```yaml
name: cre8ta-backend
services:
  - name: backend
    github:
      branch: main
      repo: your-github-org/cre8ta-backend
    build_command: npm install && npm run prisma:generate
    run_command: npm start
    envs:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        type: DATABASE
databases:
  - name: postgres-db
    engine: POSTGRESQL
    production: true
```

### 5. Railway.app Deployment

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Link project
railway link

# Deploy
railway up

# Configure PostgreSQL
# Railway automatically provides DATABASE_URL
```

### 6. Render Deployment

1. Push code to GitHub
2. Create account at render.com
3. Create new Web Service
4. Connect GitHub repository
5. Set runtime to Node 20
6. Add PostgreSQL database
7. Configure environment variables
8. Deploy

## Database Setup

### PostgreSQL Installation

#### macOS
```bash
brew install postgresql@15
brew services start postgresql@15
```

#### Ubuntu/Debian
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

#### Windows
- Download from https://www.postgresql.org/download/windows/
- Follow installer instructions

### Database Configuration

```bash
# Connect to PostgreSQL
psql postgres

# Create database
CREATE DATABASE cre8ta_db;

# Create user
CREATE USER cre8ta_user WITH PASSWORD 'secure_password';

# Grant privileges
ALTER ROLE cre8ta_user SET client_encoding TO 'utf8';
ALTER ROLE cre8ta_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE cre8ta_user SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE cre8ta_db TO cre8ta_user;
```

### Connection String
```
postgresql://cre8ta_user:secure_password@localhost:5432/cre8ta_db
```

## Environment Configuration

### Production .env Template
```env
# Server
NODE_ENV=production
PORT=5000

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# JWT
JWT_SECRET=[generate: openssl rand -base64 32]
JWT_REFRESH_SECRET=[generate: openssl rand -base64 32]
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Email Service
RESEND_API_KEY=your_resend_api_key
SENDER_EMAIL=noreply@cre8ta.co.za

# Cloud Storage
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Payment Gateway
PAYFAST_MERCHANT_ID=your_merchant_id
PAYFAST_MERCHANT_KEY=your_merchant_key

# Frontend URLs
FRONTEND_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com

# Feature Flags
ENABLE_PAYMENTS=true
ENABLE_EMAIL_VERIFICATION=true
ENABLE_REAL_NOTIFICATIONS=false
```

### Generating Secure Keys
```bash
# Generate JWT secrets
openssl rand -base64 32
openssl rand -base64 32

# Store in .env securely
```

## Performance Optimization

### Database Optimization

```javascript
// Connection pooling (in production)
DATABASE_URL="postgresql://user:pass@host/db?schema=public&pgbouncer=true"
```

### Caching Strategy

```javascript
// Implement Redis caching (optional)
import redis from 'redis';
const client = redis.createClient();

// Cache creator profiles
const getCreatorCached = async (id) => {
  const cached = await client.get(`creator:${id}`);
  if (cached) return JSON.parse(cached);
  
  const creator = await prisma.user.findUnique({ where: { id } });
  await client.setex(`creator:${id}`, 3600, JSON.stringify(creator));
  return creator;
};
```

### Image Optimization

```javascript
// Cloudinary automatic optimization
cloudinary.uploader.upload(file, {
  quality: 'auto',
  fetch_format: 'auto',
  transformation: [
    { width: 1000, crop: 'scale' },
    { quality: 'auto' },
    { fetch_format: 'auto' }
  ]
});
```

### API Response Compression

```javascript
import compression from 'compression';
app.use(compression());
```

## Monitoring & Logging

### PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name "cre8ta-backend"

# Monitor
pm2 monit

# View logs
pm2 logs cre8ta-backend

# Restart on file changes
pm2 start server.js --watch
```

### Logging Configuration

```javascript
// Pino logger (already configured)
// Logs are output to:
// - Console (development)
// - File (production)

// Access logs
import pino from 'pino-http';
app.use(pinoHttp({ logger }));
```

### Monitoring Services

#### DataDog
```bash
npm install dd-trace

# In server.js
const tracer = require('dd-trace').init();
```

#### New Relic
```bash
npm install newrelic
require('newrelic');  // Must be first require
```

#### Sentry
```bash
npm install @sentry/node
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

## Health Checks

```bash
# Health endpoint
curl http://localhost:5000/health

# Response
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Backup Strategy

### Database Backups

#### PostgreSQL Backup
```bash
# Automated daily backup
0 2 * * * pg_dump $DATABASE_URL > /backups/db_$(date +%Y%m%d).sql

# Backup to S3
0 3 * * * pg_dump $DATABASE_URL | gzip | aws s3 cp - s3://cre8ta-backups/db_$(date +%Y%m%d).sql.gz
```

#### Restore from Backup
```bash
psql $DATABASE_URL < backup.sql
```

## SSL/TLS Certificate

### Using Let's Encrypt with Certbot

```bash
sudo apt install certbot python3-certbot-nginx

sudo certbot certonly --nginx -d yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

## Troubleshooting

### Common Issues

#### Database Connection Timeout
```
Error: connect timeout
```
**Solution**: Check network connectivity and firewall rules

#### Out of Memory
```
Error: FATAL ERROR: CALL_AND_RETRY_LAST
```
**Solution**: Increase Node.js heap size
```bash
node --max-old-space-size=4096 server.js
```

#### High Database Load
**Solution**: 
- Optimize queries
- Add database indexes
- Implement caching
- Use connection pooling

#### Slow API Responses
**Solution**:
- Enable compression
- Implement caching
- Optimize Prisma queries
- Monitor with APM tools

## Rollback Procedure

```bash
# Keep previous versions
git tag -a v1.0.0 -m "Production release"

# Rollback to previous version
git checkout v0.9.0
npm install
npm run prisma:migrate
pm2 restart cre8ta-backend
```

## Continuous Integration

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '20'
      - run: npm install
      - run: npm test
      - run: npm run lint
      - name: Deploy to Railway
        run: railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

## Maintenance

### Regular Tasks

- Monitor disk space
- Update dependencies monthly: `npm outdated`
- Review logs daily
- Test backup restoration quarterly
- Update security patches immediately

### Dependency Updates

```bash
# Check for outdated packages
npm outdated

# Update patch versions
npm update

# Update major versions (use caution)
npm install package@latest
```

---

For detailed information on specific platforms, visit their documentation:
- [Heroku Docs](https://devcenter.heroku.com/)
- [AWS Docs](https://docs.aws.amazon.com/)
- [DigitalOcean Docs](https://docs.digitalocean.com/)
- [Railway Docs](https://docs.railway.app/)
