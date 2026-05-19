# Cre8ta Backend - Contributing Guide

## Getting Started

1. **Fork the repository**
   ```bash
   git clone https://github.com/your-username/cre8ta-backend.git
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Set up environment**
   ```bash
   cp .env.example .env
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

## Coding Standards

### Code Style
- Use ES6+ features
- 2-space indentation
- Const/let instead of var
- Arrow functions where appropriate
- Descriptive variable names

### File Naming
- Controllers: `camelCase` (e.g., `userController.js`)
- Routes: `lowercase` (e.g., `users.js`)
- Middleware: `camelCase` (e.g., `authMiddleware.js`)

### Function Documentation
```javascript
/**
 * Brief description of what the function does
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User object with tokens
 * @throws {AppError} If authentication fails
 */
export const login = async (email, password) => {
  // Implementation
};
```

## Testing Requirements

- Write tests for new features
- Maintain at least 70% code coverage
- Test both success and error cases

```bash
npm test
npm run test:coverage
```

## Database Changes

1. **Create migration**
   ```bash
   npm run prisma:migrate
   ```

2. **Add migration description**
   ```bash
   npm run prisma:migrate -- --name add_new_field
   ```

3. **Review the generated SQL**
   ```prisma
   // prisma/migrations/[timestamp]_migration_name/migration.sql
   ```

## Commit Guidelines

- Use descriptive commit messages
- Follow conventional commits format
  ```
  feat: add user registration
  fix: handle payment validation error
  docs: update API documentation
  style: format code
  refactor: simplify authentication logic
  test: add user service tests
  ```

## Pull Request Process

1. **Create descriptive PR title**
   ```
   feat(auth): add JWT token refresh mechanism
   ```

2. **Write PR description**
   - What changes were made
   - Why changes were made
   - How to test the changes

3. **Ensure tests pass**
   ```bash
   npm test
   npm run lint
   ```

4. **Update documentation**
   - API endpoints
   - Database schema
   - Environment variables

5. **Request review**
   - Tag relevant reviewers
   - Respond to feedback promptly

## API Development

### Adding a New Endpoint

1. **Create controller method**
   ```javascript
   // src/controllers/resourceController.js
   export const getResource = asyncHandler(async (req, res) => {
     // Implementation
   });
   ```

2. **Add validation schema**
   ```javascript
   // src/middleware/validation.js
   export const resourceSchema = z.object({
     name: z.string().min(3),
     // ...
   });
   ```

3. **Add route**
   ```javascript
   // src/routes/resources.js
   router.get('/:id', resourceController.getResource);
   ```

4. **Document endpoint**
   ```markdown
   ### Get Resource
   GET /api/resources/:id
   
   **Authorization**: Required (Bearer token)
   
   **Parameters**:
   - id (string): Resource ID
   
   **Response**: 
   ```
   {
     "success": true,
     "data": { /* resource */ }
   }
   ```
   ```

### Error Handling

Use the `AppError` class for custom errors:

```javascript
import { AppError } from '../middleware/errorHandler.js';

throw new AppError('Resource not found', 404);
throw new AppError('Unauthorized access', 403);
throw new AppError('Invalid input', 400);
```

## Database Best Practices

1. **Always use transactions for related updates**
   ```javascript
   await prisma.$transaction([
     prisma.user.update({ /* ... */ }),
     prisma.profile.update({ /* ... */ }),
   ]);
   ```

2. **Avoid N+1 queries**
   ```javascript
   // ✓ Good - Include related data
   const campaigns = await prisma.campaign.findMany({
     include: { brand: true, applications: true },
   });
   
   // ✗ Bad - Separate queries in loops
   for (let campaign of campaigns) {
     const brand = await prisma.user.findUnique(/* ... */);
   }
   ```

3. **Use indexes for frequently queried fields**
   ```prisma
   model User {
     id String @id @default(cuid())
     email String @unique
     createdAt DateTime @default(now())
     
     @@index([createdAt])
   }
   ```

## Security Checklist

Before committing:
- [ ] No hardcoded secrets in code
- [ ] All user inputs are validated
- [ ] Passwords are properly hashed
- [ ] Authentication is required for protected endpoints
- [ ] Authorization checks are in place
- [ ] SQL injection is prevented (Prisma handles this)
- [ ] XSS is prevented (validate and sanitize inputs)

## Performance Considerations

1. **Paginate large result sets**
2. **Use database projections to limit fields**
3. **Cache frequently accessed data**
4. **Optimize database queries**
5. **Use compression for responses**

## Documentation

- Update README for major changes
- Document new environment variables
- Add JSDoc comments for functions
- Keep API documentation current
- Document breaking changes

## Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create git tag
4. Push to main branch
5. Create GitHub release

## Need Help?

- Check existing issues
- Read the main README
- Review similar code in the codebase
- Ask in discussions or issues

## Code of Conduct

- Be respectful and inclusive
- Welcome constructive feedback
- Help other developers
- Report issues responsibly

Thank you for contributing to Cre8ta!
