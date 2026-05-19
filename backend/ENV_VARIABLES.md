# Environment Variables Guide

This document explains all the environment variables used in the Cre8ta backend.

## Required Variables

### Server Configuration
- `NODE_ENV`: Runtime environment (`development`, `test`, `production`)
- `PORT`: Server port (default: 5000)

### Database
- `DATABASE_URL`: PostgreSQL connection string
  Format: `postgresql://[user]:[password]@[host]:[port]/[database]`

### Authentication
- `JWT_SECRET`: Secret key for signing access tokens (generate with `openssl rand -base64 32`)
- `JWT_REFRESH_SECRET`: Secret key for signing refresh tokens
- `JWT_EXPIRATION`: Access token expiration (default: `15m`)
- `JWT_REFRESH_EXPIRATION`: Refresh token expiration (default: `7d`)

### Security
- `BCRYPT_ROUNDS`: Number of bcrypt rounds for password hashing (default: 10)
- `CORS_ORIGIN`: Allowed CORS origin (for frontend)

## Optional Variables

### Email Service
Choose one:

**Option 1: Resend (Recommended)**
- `RESEND_API_KEY`: Your Resend API key
- `SENDER_EMAIL`: Email address to send from (e.g., `noreply@cre8ta.co.za`)

**Option 2: Nodemailer (Fallback)**
- `SMTP_HOST`: SMTP server host
- `SMTP_PORT`: SMTP server port
- `SMTP_USER`: SMTP username
- `SMTP_PASS`: SMTP password

### Cloud Storage
- `CLOUDINARY_CLOUD_NAME`: Your Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Your Cloudinary API key
- `CLOUDINARY_API_SECRET`: Your Cloudinary API secret

### Payment Gateway

**PayFast (South African)**
- `PAYFAST_MERCHANT_ID`: Your PayFast merchant ID
- `PAYFAST_MERCHANT_KEY`: Your PayFast merchant key
- `PAYFAST_RETURN_URL`: URL after successful payment
- `PAYFAST_CANCEL_URL`: URL if payment cancelled
- `PAYFAST_NOTIFY_URL`: Webhook URL for payment notifications

**Yoco (Alternative)**
- `YOCO_SECRET_KEY`: Your Yoco secret key
- `YOCO_PUBLIC_KEY`: Your Yoco public key

### Frontend URLs
- `FRONTEND_URL`: Frontend application URL (for email links)
- `FRONTEND_PRODUCTION_URL`: Production frontend URL

### Rate Limiting
- `RATE_LIMIT_WINDOW_MS`: Time window for rate limiting (default: 900000ms = 15 min)
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window (default: 100)

### Feature Flags
- `ENABLE_PAYMENTS`: Enable payment processing (`true`/`false`)
- `ENABLE_EMAIL_VERIFICATION`: Require email verification (`true`/`false`)
- `ENABLE_REAL_NOTIFICATIONS`: Enable real-time notifications (`true`/`false`)

### Logging
- `LOG_LEVEL`: Pino logger level (`debug`, `info`, `warn`, `error`)

## Development Setup

```env
NODE_ENV=development
PORT=5000
LOG_LEVEL=debug

DATABASE_URL=postgresql://user:password@localhost:5432/cre8ta_db

JWT_SECRET=dev_secret_key_change_in_production
JWT_REFRESH_SECRET=dev_refresh_key_change_in_production

FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

ENABLE_PAYMENTS=false
ENABLE_EMAIL_VERIFICATION=false
ENABLE_REAL_NOTIFICATIONS=false
```

## Production Setup

```env
NODE_ENV=production
PORT=5000
LOG_LEVEL=info

DATABASE_URL=postgresql://[secure_user]:[secure_pass]@[secure_host]/cre8ta_db

JWT_SECRET=[generate_with_openssl]
JWT_REFRESH_SECRET=[generate_with_openssl]

RESEND_API_KEY=[your_resend_key]
SENDER_EMAIL=noreply@cre8ta.co.za

CLOUDINARY_CLOUD_NAME=[your_value]
CLOUDINARY_API_KEY=[your_value]
CLOUDINARY_API_SECRET=[your_value]

PAYFAST_MERCHANT_ID=[your_id]
PAYFAST_MERCHANT_KEY=[your_key]

FRONTEND_URL=https://yourdomain.com
FRONTEND_PRODUCTION_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com

RATE_LIMIT_MAX_REQUESTS=100
ENABLE_PAYMENTS=true
ENABLE_EMAIL_VERIFICATION=true
ENABLE_REAL_NOTIFICATIONS=true
```

## Generating Secure Keys

### JWT Secrets
```bash
openssl rand -base64 32
# Run twice for different secrets
```

### Password for Database User
```bash
openssl rand -base64 20
```

## Security Best Practices

1. **Never commit `.env` to version control** - Always use `.env.example` template
2. **Generate strong secrets** - Use cryptographic random generation
3. **Rotate secrets periodically** - Especially in production
4. **Use different values** - Don't reuse the same secret for different purposes
5. **Protect sensitive data** - Use environment variables, not hardcoded values
6. **Validate variables** - Check required variables on startup

## Common Configuration Scenarios

### Email Verification Only
```env
ENABLE_EMAIL_VERIFICATION=true
ENABLE_PAYMENTS=false
ENABLE_REAL_NOTIFICATIONS=false
```

### Full Feature Set
```env
ENABLE_EMAIL_VERIFICATION=true
ENABLE_PAYMENTS=true
ENABLE_REAL_NOTIFICATIONS=true
```

### MVP (Minimal Viable Product)
```env
ENABLE_EMAIL_VERIFICATION=false
ENABLE_PAYMENTS=false
ENABLE_REAL_NOTIFICATIONS=false
```

## Database Connection String Formats

### Local PostgreSQL
```
postgresql://user:password@localhost:5432/cre8ta_db
```

### Heroku PostgreSQL
```
postgresql://[user]:[password]@[host]:5432/[dbname]?sslmode=require
```

### AWS RDS
```
postgresql://[user]:[password]@[rds-endpoint]:5432/cre8ta_db?sslmode=require
```

### DigitalOcean Managed Database
```
postgresql://[user]:[password]@[database-name]-do-user-...-...-[region].db.ondigitalocean.com:25060/defaultdb?sslmode=require
```

## Troubleshooting

### "Connection refused" error
- Check PostgreSQL is running
- Verify DATABASE_URL is correct
- Check database exists and user has permissions

### "Invalid token" errors
- Regenerate JWT secrets
- Verify JWT_SECRET matches what was used to create tokens
- Check token hasn't expired

### Email not sending
- Verify SMTP credentials are correct
- Check Resend API key is valid
- Verify SENDER_EMAIL is configured
- Check email service isn't rate-limited

### Cloudinary uploads failing
- Verify CLOUDINARY_CLOUD_NAME is correct
- Check API_KEY and API_SECRET match
- Verify Cloudinary account is active

## Loading Variables from Different Sources

The application loads variables in this order:
1. System environment variables
2. `.env` file (local development)
3. `.env.production` file (if `NODE_ENV=production`)
4. Defaults defined in code

Override precedence (highest to lowest):
1. System environment variables
2. `.env` file content
3. Code defaults

---

For security concerns and sensitive information, refer to the [README.md](./README.md) and [DEPLOYMENT.md](./DEPLOYMENT.md).
