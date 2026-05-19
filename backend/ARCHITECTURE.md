# Cre8ta Backend Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client (React/Vite)                  │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/REST
                       ▼
┌─────────────────────────────────────────────────────────┐
│              Express.js Application Server              │
├─────────────────────────────────────────────────────────┤
│  Middleware Layer:                                      │
│  - CORS & Security (Helmet)                             │
│  - Rate Limiting                                        │
│  - Authentication (JWT)                                 │
│  - Request Validation (Zod)                             │
│  - Error Handling                                       │
│  - Logging (Pino)                                       │
└────────────┬────────────────────────────────┬───────────┘
             │                                │
             ▼                                ▼
┌────────────────────────┐      ┌──────────────────────────┐
│   Business Logic       │      │   External Services      │
│  (Controllers/Routes)  │      │                          │
├────────────────────────┤      ├──────────────────────────┤
│ • Authentication       │      │ • Email (Resend)         │
│ • User Management      │      │ • Storage (Cloudinary)   │
│ • Campaign Management  │      │ • Payments (PayFast)     │
│ • Applications         │      │ • Analytics              │
│ • Messaging            │      │                          │
│ • Payments             │      │                          │
└────────┬───────────────┘      └──────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│          Data Access Layer (Prisma ORM)                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
         ┌─────────────────────────┐
         │   PostgreSQL Database   │
         ├─────────────────────────┤
         │ • Users                 │
         │ • Campaigns             │
         │ • Applications          │
         │ • Payments              │
         │ • Messages              │
         │ • Analytics             │
         └─────────────────────────┘
```

## Request Flow

```
HTTP Request
    │
    ▼
CORS & Security Headers (Helmet)
    │
    ▼
Rate Limiting
    │
    ▼
Body Parser (JSON)
    │
    ▼
Route Matching
    │
    ▼
Authentication Middleware (JWT)
    │
    ▼
Validation Middleware (Zod)
    │
    ▼
Business Logic (Controller)
    │
    ├─ Database Query (Prisma)
    │  │
    │  └─ PostgreSQL
    │
    ├─ External Service Call (if needed)
    │
    └─ Response
    │
    ▼
Error Handler (if error)
    │
    ▼
HTTP Response
```

## Module Organization

```
src/
├── config/               # Configuration
│   ├── database.js       # Prisma connection
│   ├── auth.js           # JWT utilities
│   ├── logger.js         # Pino logger
│   ├── cloudinary.js     # Cloud storage
│   └── rateLimiter.js    # Rate limiting
│
├── controllers/          # Business logic & request handling
│   ├── authController.js
│   ├── userController.js
│   ├── campaignController.js
│   ├── applicationController.js
│   ├── messageController.js
│   ├── paymentController.js
│   ├── portfolioController.js
│   └── analyticsController.js
│
├── middleware/           # Request processing
│   ├── auth.js          # Authentication & authorization
│   ├── validation.js     # Input validation schemas
│   └── errorHandler.js   # Error handling & async wrapper
│
├── routes/               # API endpoints
│   ├── auth.js
│   ├── users.js
│   ├── campaigns.js
│   ├── applications.js
│   ├── messages.js
│   ├── payments.js
│   └── portfolio.js
│
├── services/             # Business logic (reusable)
│   ├── emailService.js
│   ├── paymentService.js
│   ├── storageService.js
│   ├── notificationService.js
│   └── analyticsService.js
│
├── utils/                # Helpers & constants
│   ├── helpers.js        # Utility functions
│   └── constants.js      # Constants & enums
│
└── app.js               # Express app setup
```

## Data Flow Example: User Registration

```
POST /api/auth/register
│
├─ Body: { email, password, name, role }
│
├─ CORS & Security Headers Check ✓
│
├─ Rate Limiting Check ✓
│
├─ Validation (Zod Schema) 
│  └─ Verify email format, password strength, etc. ✓
│
├─ Controller: authController.register()
│  │
│  ├─ Check if email exists
│  │  └─ Prisma: user.findUnique({ where: { email } })
│  │     └─ PostgreSQL Query
│  │
│  ├─ Hash password (bcrypt)
│  │
│  ├─ Generate verification token
│  │
│  ├─ Create user & profile
│  │  └─ Prisma: user.create({
│  │       data: { email, passwordHash, role, ... }
│  │     })
│  │     └─ PostgreSQL INSERT
│  │
│  ├─ Send verification email
│  │  └─ emailService.sendVerificationEmail()
│  │     └─ Resend API Call
│  │
│  └─ Generate JWT tokens
│
└─ Response: { user, accessToken, refreshToken }
```

## Authentication Flow

```
1. User Registration
   POST /api/auth/register
   ├─ Create account
   ├─ Hash password
   └─ Send verification email

2. Email Verification
   GET /api/auth/verify/:token
   └─ Mark email as verified

3. Login
   POST /api/auth/login
   ├─ Find user by email
   ├─ Compare password hash
   └─ Generate JWT tokens

4. Protected Request
   GET /api/users/profile
   ├─ Authorization: Bearer <access_token>
   ├─ Verify JWT signature
   ├─ Check token expiration
   ├─ Extract user info
   └─ Process request

5. Token Refresh
   POST /api/auth/refresh
   ├─ Verify refresh token
   └─ Generate new access token
```

## Database Schema Relationships

```
User (1) ──── (1) CreatorProfile
User (1) ──── (1) BrandProfile
User (1) ──── (M) Campaign
User (1) ──── (M) Application (as Creator)
Campaign (1) ──── (M) Application
Application (1) ──── (1) Payment
User (1) ──── (M) Message (as Sender)
User (1) ──── (M) Message (as Receiver)
User (1) ──── (M) Earning (Creator)
User (1) ──── (M) PortfolioItem (Creator)
```

## Scalability Considerations

### Current Architecture (MVP)
- Single Node.js instance
- PostgreSQL database
- In-memory caching (if added later)
- Cloudinary for file storage

### Future Scaling
```
Load Balancer
    ├─ API Server 1 (Node.js)
    ├─ API Server 2 (Node.js)
    └─ API Server 3 (Node.js)
         │
         ▼
    Connection Pool
         │
         ▼
    PostgreSQL (Primary)
         │
         ├─ Read Replica
         └─ Backup Replica
         
    Redis Cache Layer
    Message Queue (Bull)
    CDN (CloudFlare)
```

## Security Architecture

```
┌────────────────────────────────────┐
│     CORS & Origin Validation       │
└────────────┬───────────────────────┘
             │
             ▼
┌────────────────────────────────────┐
│    Security Headers (Helmet)       │
│  - X-Frame-Options                 │
│  - X-Content-Type-Options          │
│  - CSP Headers                     │
└────────────┬───────────────────────┘
             │
             ▼
┌────────────────────────────────────┐
│   Rate Limiting & DDoS Protection  │
└────────────┬───────────────────────┘
             │
             ▼
┌────────────────────────────────────┐
│    Input Validation & Sanitization │
│  - Zod schema validation           │
│  - Type coercion                   │
│  - Range checking                  │
└────────────┬───────────────────────┘
             │
             ▼
┌────────────────────────────────────┐
│    JWT Authentication              │
│  - Token verification              │
│  - Signature validation            │
│  - Expiration checking             │
└────────────┬───────────────────────┘
             │
             ▼
┌────────────────────────────────────┐
│    Authorization Checks            │
│  - Role-based access control       │
│  - Resource ownership verification │
└────────────┬───────────────────────┘
             │
             ▼
┌────────────────────────────────────┐
│    SQL Injection Prevention         │
│  - Parameterized queries (Prisma)  │
│  - ORM protection                  │
└────────────┬───────────────────────┘
             │
             ▼
     Processed Request
```

## Error Handling

```
Error Occurs
    │
    ▼
┌──────────────────────┐
│ Error Type Check     │
└──┬───────────────────┘
   │
   ├─ Prisma Error
   │  ├─ Unique Constraint → 409 Conflict
   │  ├─ Validation Error → 400 Bad Request
   │  └─ Not Found → 404 Not Found
   │
   ├─ JWT Error
   │  ├─ Invalid → 401 Unauthorized
   │  └─ Expired → 401 Unauthorized
   │
   ├─ Validation Error (Zod)
   │  └─ 400 Bad Request with field errors
   │
   ├─ Authorization Error (AppError)
   │  ├─ 403 Forbidden (insufficient permissions)
   │  └─ 401 Unauthorized (not authenticated)
   │
   └─ Unexpected Error
      └─ 500 Internal Server Error
          │
          ▼
       Log to file/service
       Return generic message
```

## Performance Optimization

### Database
- Indexes on frequently queried fields
- Connection pooling
- N+1 query prevention (Prisma include/select)
- Query optimization

### API
- Response compression
- Pagination for large datasets
- Caching strategy
- Rate limiting

### Deployment
- Process manager (PM2)
- Reverse proxy (Nginx)
- Load balancing
- CDN for static assets

## Monitoring & Observability

```
┌─────────────────────────────────────┐
│      Application Monitoring         │
├─────────────────────────────────────┤
│  • Request logging (Pino)           │
│  • Error tracking                   │
│  • Performance metrics              │
│  • Health checks                    │
└──────────────────┬──────────────────┘
                   │
        ┌──────────┼──────────┐
        ▼          ▼          ▼
    File Logs  Console  External Service
                       (e.g., Sentry, DataDog)
```

---

**Last Updated**: 2024
**Version**: 1.0.0
