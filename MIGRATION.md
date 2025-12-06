# Authentication Migration Guide

This document outlines the authentication architecture changes from NextAuth to a custom JWT-based authentication system.

## Architecture Overview

The authentication system has been migrated from a frontend-based NextAuth implementation to a backend API-based JWT authentication system.

### Before (NextAuth)

- Authentication handled by Next.js frontend
- NextAuth with Prisma adapter
- Database accessed directly from frontend
- Session-based authentication with cookies

### After (Custom JWT)

- Authentication handled by NestJS backend API
- JWT tokens (access + refresh)
- Database accessed only from backend
- Token-based authentication with localStorage/cookies

## Key Components

### Backend (apps/api)

#### Authentication Flow

1. **Local Authentication**
   - Email/password registration and login
   - Passwords hashed with bcrypt
   - Returns JWT access token (15min) and refresh token (30 days)

2. **Google OAuth**
   - OAuth 2.0 flow with Passport.js
   - Auto-links accounts if email exists
   - Handles invitation acceptance during OAuth signup

3. **Session Management**
   - Database-backed sessions for refresh tokens
   - Auto-extends session on activity
   - Cleanup of expired sessions

#### API Endpoints

**Authentication**

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/google/callback` - Google OAuth callback
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/session` - Validate session
- `GET /api/auth/profile` - Get current user

**Users**

- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin only)
- `POST /api/users/:id/password` - Update password

**Invitations**

- `POST /api/invitations` - Create invitation (admin only)
- `GET /api/invitations` - Get all invitations
- `POST /api/invitations/:token/accept` - Accept invitation
- `DELETE /api/invitations/:id` - Revoke invitation
- `PATCH /api/invitations/:id/resend` - Resend invitation

### Frontend (apps/web)

#### Auth Context (`contexts/auth.tsx`)

Provides authentication state and methods:

- `user` - Current authenticated user
- `login()` - Login with email/password
- `register()` - Register new account
- `logout()` - Logout user
- `loginWithGoogle()` - Initiate Google OAuth
- `refreshUser()` - Refresh user data

#### API Client (`lib/api/client.ts`)

Handles all API communication:

- Automatic token management
- Token refresh on 401 responses
- Request/response interceptors
- Type-safe API methods

#### Protected Routes

- `<ProtectedRoute>` - Requires authentication
- `<AdminRoute>` - Requires admin role

## Migration Steps

### 1. Environment Variables

#### Backend (apps/api/.env)

```env
DATABASE_URL="postgresql://..."
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GOOGLE_CALLBACK_URL="http://localhost:4000/api/auth/google/callback"
RESEND_API_KEY="..."
ADMIN_WHITELIST="admin@example.com"
```

#### Frontend (apps/web/.env)

```env
NEXT_PUBLIC_API_URL="http://localhost:4000/api"
NEXT_PUBLIC_APP_URL="http://localhost:3003"
```

### 2. Database Migration

Run Prisma migrations in the API app:

```bash
cd apps/api
npx prisma generate
npx prisma db push
```

### 3. Update Components

Replace NextAuth hooks with custom auth hooks:

```tsx
// Before
import { useSession } from "next-auth/react"

// After
import { useAuth } from "@/contexts/auth"

const { data: session, status } = useSession()

const { user, isLoading } = useAuth()
```

### 4. Update Protected Pages

```tsx
// After
import { ProtectedRoute } from "@/contexts/auth"

// Before
export default function ProtectedPage() {
  const { data: session } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/auth/signin")
    },
  })
  // ...
}

export default function ProtectedPage() {
  return <ProtectedRoute>{/* Your protected content */}</ProtectedRoute>
}
```

## Security Considerations

1. **Token Storage**
   - Access tokens stored in memory/localStorage
   - Refresh tokens in httpOnly cookies (future enhancement)
   - Consider using secure cookies for production

2. **CORS Configuration**
   - Configure CORS in NestJS for production domains
   - Restrict origins to trusted domains only

3. **Rate Limiting**
   - Implement rate limiting on auth endpoints
   - Prevent brute force attacks

4. **Input Validation**
   - All inputs validated with class-validator
   - SQL injection prevention with Prisma
   - XSS prevention with proper escaping

## Testing

### Local Development

1. Start the backend:

```bash
cd apps/api
pnpm dev
```

2. Start the frontend:

```bash
cd apps/web
pnpm dev
```

3. Test authentication flows:
   - Register new account
   - Login with email/password
   - Login with Google
   - Refresh token flow
   - Protected route access

### Production Deployment

1. Update environment variables for production
2. Enable HTTPS for both frontend and backend
3. Configure proper CORS origins
4. Set secure cookie options
5. Enable rate limiting
6. Configure monitoring and logging

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check API_URL configuration
   - Verify CORS settings in NestJS

2. **Token Expiration**
   - Tokens auto-refresh on 401
   - Manual refresh with `refreshUser()`

3. **OAuth Redirect Issues**
   - Verify Google OAuth callback URL
   - Check redirect URL configuration

4. **Database Connection**
   - Verify DATABASE_URL in API app
   - Run Prisma migrations

## Future Enhancements

1. **Security**
   - Implement refresh token rotation
   - Add CSRF protection
   - Enable 2FA support

2. **Features**
   - Password reset flow
   - Email verification
   - Social login providers (GitHub, Microsoft)
   - Session management UI

3. **Performance**
   - Redis for session storage
   - Response caching
   - Connection pooling optimization
