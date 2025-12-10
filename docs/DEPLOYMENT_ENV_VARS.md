# Deployment Environment Variables

## Overview

After moving authentication from the frontend (NextAuth) to the backend (NestJS), the environment variables needed for deployment have been reorganized.

## Frontend Deployment Variables

The frontend now only needs minimal environment variables since authentication is handled by the backend.

### Required Variables in GitHub Actions

**Repository Variables (`vars.*`):**

- `NEXT_PUBLIC_API_URL` - Backend API URL (e.g., `https://api.crocova.com`)
- `NEXT_PUBLIC_APP_URL` - Frontend application URL (e.g., `https://crocova.com`)

**Secrets (`secrets.*`):**

- `AWS_ACCESS_KEY_ID` - For ECR access
- `AWS_SECRET_ACCESS_KEY` - For ECR access

### Runtime Variables Set Automatically

- `NODE_ENV=production` - Set in workflow
- `GIT_COMMIT_HASH` - Set from GitHub context
- `BUILD_TIME` - Generated at deploy time

## Backend Deployment Variables

The backend API now handles all authentication and sensitive operations.

### Required Variables in GitHub Actions

**Repository Variables (`vars.*`):**

- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CALLBACK_URL` - OAuth callback URL (e.g., `https://api.crocova.com/auth/google/callback`)
- `RESEND_FROM_EMAIL` - Sender email address
- `RESEND_FROM_NAME` - Sender display name
- `FRONTEND_URL` - Frontend URL for redirects (e.g., `https://crocova.com`)
- `ADMIN_WHITELIST` - Comma-separated list of admin emails

**Secrets (`secrets.*`):**

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT access tokens
- `JWT_REFRESH_SECRET` - Secret key for JWT refresh tokens
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `RESEND_API_KEY` - Resend API key for email
- `ENCRYPTION_KEY` - 32-byte hex string for AES-256 encryption of OAuth tokens
- `AWS_ACCESS_KEY_ID` - For ECR access
- `AWS_SECRET_ACCESS_KEY` - For ECR access

### Runtime Variables Set Automatically

- `NODE_ENV=production` - Set in workflow
- `PORT=4000` - API port

## Variables No Longer Needed

These variables were removed from the frontend deployment as they're now handled by the backend:

- ❌ `DATABASE_URL` - Frontend doesn't access database
- ❌ `NEXTAUTH_URL` - No longer using NextAuth
- ❌ `NEXTAUTH_SECRET` - No longer using NextAuth
- ❌ `AUTH_TRUST_HOST` - NextAuth specific
- ❌ `GOOGLE_CLIENT_ID` - Backend handles OAuth
- ❌ `GOOGLE_CLIENT_SECRET` - Backend handles OAuth
- ❌ `RESEND_API_KEY` - Backend handles email
- ❌ `EMAIL_FROM` - Backend handles email
- ❌ `ADMIN_WHITELIST` - Backend handles authorization

## Setting Up GitHub Secrets and Variables

1. Go to your GitHub repository settings
2. Navigate to "Secrets and variables" → "Actions"

### For Frontend:

```bash
# Repository variables
NEXT_PUBLIC_API_URL="https://api.crocova.com"
NEXT_PUBLIC_APP_URL="https://crocova.com"

# Secrets (already set for AWS)
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
```

### For Backend:

```bash
# Repository variables
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CALLBACK_URL="https://api.crocova.com/auth/google/callback"
RESEND_FROM_EMAIL="noreply@crocova.com"
RESEND_FROM_NAME="Crocova"
FRONTEND_URL="https://crocova.com"
ADMIN_WHITELIST="admin@crocova.com,other-admin@crocova.com"

# Secrets
DATABASE_URL="postgresql://user:pass@host:5432/crocova_db"
JWT_SECRET="your-secure-jwt-secret"
JWT_REFRESH_SECRET="your-secure-refresh-secret"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
RESEND_API_KEY="re_xxxxxxxxxxxxx"
ENCRYPTION_KEY="<64-char-hex>"  # Generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
```

## Deployment Workflows

- **Frontend**: `.github/workflows/deploy-frontend.yml` - Deploys the Next.js web application
- **Backend**: `.github/workflows/deploy-backend.yml` - Deploys the NestJS API server

Both workflows are triggered after their respective release workflows complete successfully.
