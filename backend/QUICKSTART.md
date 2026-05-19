# Cre8ta Backend - Quick Start Guide

## 🚀 Getting Started (5 minutes)

### 1. Prerequisites
- Node.js v20+
- PostgreSQL installed and running
- npm or yarn

### 2. Initial Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database details
# At minimum, set:
# DATABASE_URL=postgresql://user:password@localhost:5432/cre8ta_db
```

### 3. Database Setup

```bash
# Create database and user (PostgreSQL)
createdb cre8ta_db
psql -d cre8ta_db -c "CREATE USER cre8ta_user WITH PASSWORD 'password';"
psql -d cre8ta_db -c "GRANT ALL PRIVILEGES ON DATABASE cre8ta_db TO cre8ta_user;"

# Run migrations
npm run prisma:migrate

# Seed test data (optional)
npm run prisma:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Server runs at: `http://localhost:5000`

Test it: `curl http://localhost:5000/health`

## 📚 Quick Reference

### Common Commands

```bash
npm run dev              # Start dev server with hot reload
npm start               # Start production server
npm test                # Run tests
npm run lint            # Check code style
npm run prisma:migrate  # Create database migration
npm run prisma:studio   # Open Prisma Studio
npm run prisma:seed     # Seed sample data
```

### Test Credentials (After Seeding)

**Creator:**
```
Email: creator@example.com
Password: password123
```

**Brand:**
```
Email: brand@example.com
Password: brand123
```

## 🔧 Development Workflow

### Making API Requests

1. **Register a user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "role": "creator"
  }'
```

2. **Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

3. **Use access token:**
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer <access_token>"
```

### Using Postman

1. Import `Postman_Collection.json`
2. Set variables in collection:
   - `base_url`: `http://localhost:5000/api`
   - `access_token`: Get from login response
   - `refresh_token`: Get from login response

## 📱 Frontend Integration

### Configure Frontend

In `cre8ta-client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### CORS Settings

Backend is configured for:
```env
CORS_ORIGIN=http://localhost:5173
```

Change in `.env` if frontend runs on different port.

## 🐳 Using Docker

```bash
# Start with Docker Compose
docker-compose up -d

# Check logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

## 🔐 Security Checklist

Before deploying to production:

- [ ] Generate strong JWT secrets: `openssl rand -base64 32`
- [ ] Update database credentials
- [ ] Set `NODE_ENV=production`
- [ ] Configure all external services (email, storage, payments)
- [ ] Enable email verification
- [ ] Set up HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Enable rate limiting

## 🐛 Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
```bash
# Check PostgreSQL is running
pg_isready

# Or start PostgreSQL
sudo systemctl start postgresql  # Linux
brew services start postgresql@15  # macOS
```

### Port Already in Use

```
Error: listen EADDRINUSE :::5000
```

**Solution:**
```bash
# Change port in .env
PORT=5001

# Or kill process using port 5000
lsof -i :5000
kill -9 <PID>
```

### Prisma Migration Issues

```bash
# Reset database (development only!)
npm run prisma:migrate reset

# Or manually migrate
npm run prisma:migrate -- --skip-generate
```

## 📚 Documentation

- **README**: `README.md` - Complete API documentation
- **Deployment**: `DEPLOYMENT.md` - Deployment guides for various platforms
- **Contributing**: `CONTRIBUTING.md` - Development guidelines
- **Postman Collection**: `Postman_Collection.json` - API endpoints

## 🔗 Related Resources

- [Node.js Docs](https://nodejs.org/docs/)
- [Express Documentation](https://expressjs.com/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

## 📞 Support

- Check [README.md](./README.md) for common issues
- Review code comments in `src/` directory
- Check GitHub issues for similar problems

## Next Steps

1. **Understand the structure:**
   - Read `src/` directory organization
   - Check `package.json` for dependencies

2. **Explore the code:**
   - Start with `server.js` and `src/app.js`
   - Review a controller like `src/controllers/authController.js`
   - Check a route file like `src/routes/auth.js`

3. **Make changes:**
   - Create a feature branch
   - Follow [CONTRIBUTING.md](./CONTRIBUTING.md) guidelines
   - Test your changes

4. **Deploy:**
   - Read [DEPLOYMENT.md](./DEPLOYMENT.md) for your platform
   - Follow the deployment checklist

## 🎉 Ready to go!

You now have a fully functional Cre8ta backend. Start building amazing features!

For detailed information, refer to the [README.md](./README.md) and other documentation files.
