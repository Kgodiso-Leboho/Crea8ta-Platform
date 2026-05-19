# Cre8ta Backend API

A production-ready backend for Cre8ta, a creator-brand collaboration platform connecting South African content creators with brands for paid partnerships.

## Tech Stack

- **Runtime**: Node.js v20+
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **File Storage**: Cloudinary
- **Email**: Resend (with Nodemailer fallback)
- **Payments**: PayFast / Yoco (South African)
- **Logging**: Pino
- **Testing**: Jest + Supertest

## Prerequisites

- Node.js v20 or higher
- PostgreSQL database
- npm or yarn
- Environment variables configured

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/cre8ta_db
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret
# ... other variables
```

### 4. Set up the database
```bash
# Run migrations
npm run prisma:migrate

# Seed the database (optional)
npm run prisma:seed
```

### 5. Start the server
```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

Server will be available at `http://localhost:5000`

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files (database, auth, logger, etc)
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Custom middleware (auth, validation, error handling)
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic (email, payments, storage)
│   ├── utils/           # Utility functions and constants
│   └── app.js           # Express app setup
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.js          # Database seeding script
├── tests/               # Test files
├── .env.example         # Environment variables template
├── eslint.config.js     # ESLint configuration
├── package.json         # Dependencies and scripts
└── server.js            # Server entry point
```

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Core Endpoints

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `GET /auth/verify/:token` - Verify email
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password

#### Users
- `GET /users/profile` - Get current user profile
- `PUT /users/profile` - Update user profile
- `GET /users/creators` - List creators
- `GET /users/brands` - List brands
- `GET /users/creators/:id` - Get creator profile
- `GET /users/brands/:id` - Get brand profile

#### Campaigns
- `GET /campaigns` - List campaigns
- `POST /campaigns` - Create campaign (brand only)
- `GET /campaigns/:id` - Get campaign details
- `PUT /campaigns/:id` - Update campaign (brand only)
- `DELETE /campaigns/:id` - Delete campaign (brand only)
- `POST /campaigns/:id/publish` - Publish campaign
- `POST /campaigns/:id/close` - Close campaign

#### Applications
- `POST /applications/:campaignId/apply` - Apply to campaign (creator only)
- `GET /applications/creator/my-applications` - Get creator's applications
- `GET /applications/:campaignId/applications` - Get campaign applications (brand only)
- `PUT /applications/:applicationId/status` - Update application status (brand only)

#### Messaging
- `GET /messages/threads` - Get conversation threads
- `GET /messages/:otherUserId` - Get messages with user
- `POST /messages/:receiverId/send` - Send message
- `GET /messages/unread` - Get unread count

#### Payments
- `POST /payments/initiate` - Initiate payment (brand only)
- `GET /payments/earnings` - Get creator earnings
- `GET /payments/spending` - Get brand spending (brand only)
- `GET /payments/history` - Get transaction history

## Database Schema

### Key Tables

#### Users
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `passwordHash` (String)
- `role` (Enum: 'creator', 'brand')
- `name` (String)
- `verified` (Boolean)
- `createdAt`, `updatedAt` (Timestamps)

#### CreatorProfile
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `followers` (Integer)
- `engagementRate` (Float)
- `niches` (Array)
- `socialLinks` (JSON)

#### Campaign
- `id` (UUID, Primary Key)
- `brandId` (UUID, Foreign Key)
- `title` (String)
- `budget` (Float)
- `category` (String)
- `status` (Enum: 'draft', 'active', 'completed', 'cancelled')
- `deadline` (DateTime)

#### Application
- `id` (UUID, Primary Key)
- `campaignId` (UUID, Foreign Key)
- `creatorId` (UUID, Foreign Key)
- `status` (Enum: 'pending', 'accepted', 'rejected', 'withdrawn')
- `proposedRate` (Float)

#### Payment
- `id` (UUID, Primary Key)
- `applicationId` (UUID, Foreign Key)
- `amount` (Float)
- `currency` (String, Default: 'ZAR')
- `status` (Enum: 'pending', 'completed', 'failed')

## Security Features

- ✅ Password hashing with bcrypt (10 rounds)
- ✅ JWT authentication with short-lived access tokens (15 minutes)
- ✅ Refresh token rotation
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ Input validation with Zod
- ✅ CORS protection
- ✅ Helmet.js security headers
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection
- ✅ Environment variables for secrets

## Development

### Running Tests
```bash
npm test              # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:e2e     # Run end-to-end tests
```

### Database Operations
```bash
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Create migration
npm run prisma:studio    # Open Prisma Studio
npm run prisma:seed      # Seed database
```

### Linting
```bash
npm run lint         # Check for lint errors
npm run lint:fix     # Fix lint errors
```

## Deployment

### Prerequisites
- PostgreSQL database (production)
- Environment variables configured
- Node.js v20 installed

### Steps

1. **Build & Install Dependencies**
   ```bash
   npm ci --only=production
   ```

2. **Run Database Migrations**
   ```bash
   npm run prisma:migrate -- --skip-generate
   ```

3. **Start Server**
   ```bash
   npm start
   ```

4. **Using PM2 (Recommended)**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "cre8ta-backend"
   pm2 save
   pm2 startup
   ```

5. **Using Docker**
   ```bash
   docker build -t cre8ta-backend .
   docker run -d -p 5000:5000 --env-file .env cre8ta-backend
   ```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://[user]:[password]@[host]:[port]/[database]
JWT_SECRET=[generate_strong_random_key]
JWT_REFRESH_SECRET=[generate_strong_random_key]
FRONTEND_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com
# ... configure all other services
```

## Test Credentials

After running `npm run prisma:seed`:

**Creator Account**
- Email: `creator@example.com`
- Password: `password123`

**Brand Account**
- Email: `brand@example.com`
- Password: `password123`

## Common Issues

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running and DATABASE_URL is correct in .env

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution**: Change PORT in .env or kill process using port 5000

### Prisma Client Not Generated
```
Error: Cannot find module '@prisma/client'
```
**Solution**: Run `npm run prisma:generate`

## Contributing

1. Create a feature branch
2. Make your changes
3. Ensure tests pass
4. Submit a pull request

## API Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed error message"
}
```

### Paginated Response
```json
{
  "success": true,
  "data": { /* array of items */ },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

## Support

For issues and feature requests, please create an issue in the repository.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Roadmap

- [ ] Real-time notifications with Socket.io
- [ ] Advanced analytics dashboard
- [ ] AI-powered creator recommendations
- [ ] Video upload support
- [ ] Contract management
- [ ] Milestone-based payments
- [ ] Mobile app API
- [ ] GraphQL API option

## Related Repositories

- [Cre8ta Frontend](https://github.com/cre8ta/cre8ta-client) - React/Vite frontend application

---

**Last Updated**: 2024
**Version**: 1.0.0
