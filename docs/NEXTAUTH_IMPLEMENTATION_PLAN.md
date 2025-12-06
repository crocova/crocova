# NextAuth + Prisma + Invitation System - Complete Implementation Plan

**Project:** Crocova
**Database:** PostgreSQL
**Email System:** Implement both email sending and manual link sharing
**Framework:** Next.js 16.0.3 with App Router
**Auth:** NextAuth v5 (Auth.js) with Google OAuth
**ORM:** Prisma
**Design System:** Atomic Design (atoms, molecules, organisms, templates)

---

## Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Authentication Flow](#authentication-flow)
4. [File Structure](#file-structure)
5. [Component Reusability](#component-reusability)
6. [Phase-by-Phase Implementation](#phase-by-phase-implementation)
7. [Environment Variables](#environment-variables)
8. [Security Considerations](#security-considerations)
9. [Testing Checklist](#testing-checklist)

---

## Overview

### Goals

- ✅ Invitation-only platform (no public signup)
- ✅ Google OAuth authentication via NextAuth v5
- ✅ Role-based access control (ADMIN, USER, PENDING)
- ✅ Email invitations + manual link sharing option
- ✅ PostgreSQL database with Prisma ORM
- ✅ Full i18n support (English, Spanish)
- ✅ Reuse existing atomic design components

### Key Features

1. **Admin Bootstrap**: First admin auto-created from `ADMIN_WHITELIST`
2. **Invitation System**: Admins send invitations via email or share links manually
3. **Token-Based Access**: Unique, expiring tokens for each invitation
4. **Audit Logging**: Track all authentication and invitation events
5. **Protected Routes**: Middleware-based route protection
6. **User Management**: Admins can manage users and invitations

---

## Database Schema

### Prisma Schema (`/prisma/schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ============================================
// NEXTAUTH REQUIRED TABLES
// ============================================

model Account {
  id                String  @id @default(cuid())
  userId            String  @map("user_id")
  type              String
  provider          String
  providerAccountId String  @map("provider_account_id")
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique @map("session_token")
  userId       String   @map("user_id")
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

// ============================================
// APPLICATION MODELS
// ============================================

enum UserRole {
  ADMIN          // Can manage invitations, users, and all system features
  USER           // Regular user with basic access
  PENDING        // User registered but not yet approved
}

enum UserStatus {
  ACTIVE         // Can access the platform
  INACTIVE       // Account disabled
  PENDING        // Waiting for approval
}

enum InvitationStatus {
  PENDING        // Invitation sent, not yet accepted
  ACCEPTED       // User accepted and signed up
  EXPIRED        // Invitation expired
  REVOKED        // Admin revoked the invitation
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime? @map("email_verified")
  image         String?
  role          UserRole  @default(PENDING)
  status        UserStatus @default(PENDING)

  // Invitation tracking
  invitationId  String?   @unique @map("invitation_id")
  invitation    Invitation? @relation(fields: [invitationId], references: [id])

  // Metadata
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  lastLoginAt   DateTime? @map("last_login_at")

  // Relations
  accounts      Account[]
  sessions      Session[]
  sentInvitations Invitation[] @relation("SentInvitations")

  @@map("users")
}

model Invitation {
  id            String           @id @default(cuid())
  email         String
  token         String           @unique
  role          UserRole         @default(USER)
  status        InvitationStatus @default(PENDING)
  message       String?          @db.Text

  // Who sent the invitation
  invitedBy     String?          @map("invited_by")
  inviter       User?            @relation("SentInvitations", fields: [invitedBy], references: [id])

  // Expiry (default 7 days from creation)
  expiresAt     DateTime         @map("expires_at")
  acceptedAt    DateTime?        @map("accepted_at")

  // Metadata
  createdAt     DateTime         @default(now()) @map("created_at")
  updatedAt     DateTime         @updatedAt @map("updated_at")

  // Relations
  user          User?

  @@index([email])
  @@index([token])
  @@index([status])
  @@map("invitations")
}

// ============================================
// AUDIT LOG
// ============================================

enum AuditAction {
  USER_CREATED
  USER_UPDATED
  USER_DELETED
  USER_LOGIN
  USER_LOGOUT
  INVITATION_SENT
  INVITATION_ACCEPTED
  INVITATION_REVOKED
  INVITATION_EXPIRED
}

model AuditLog {
  id          String      @id @default(cuid())
  action      AuditAction
  userId      String?     @map("user_id")
  email       String?
  metadata    Json?       // Flexible field for additional data
  ipAddress   String?     @map("ip_address")
  userAgent   String?     @map("user_agent")
  createdAt   DateTime    @default(now()) @map("created_at")

  @@index([userId])
  @@index([action])
  @@index([createdAt])
  @@map("audit_logs")
}
```

---

## Authentication Flow

### 1. Admin Bootstrap Flow

```mermaid
graph TD
    A[Admin in ADMIN_WHITELIST] --> B[Signs in with Google]
    B --> C{User exists?}
    C -->|No| D[Create User with role=ADMIN, status=ACTIVE]
    C -->|Yes| E{Is ADMIN?}
    E -->|Yes| F[Allow login]
    E -->|No| G[Error: Not admin]
    D --> F
    F --> H[Redirect to /dashboard]
```

**Implementation:**

- Check if user email is in `process.env.ADMIN_WHITELIST.split(',')`
- Auto-create user with ADMIN role on first login
- No invitation required for whitelisted admins

---

### 2. Invitation Flow (Email)

```mermaid
graph TD
    A[Admin creates invitation] --> B[System generates unique token]
    B --> C[Save to database with expiresAt = 7 days]
    C --> D[Send email with invitation link]
    D --> E[User clicks link: /auth/accept-invitation?token=xxx]
    E --> F{Token valid?}
    F -->|No| G[Show error: Invalid/Expired]
    F -->|Yes| H[Show invitation details]
    H --> I[User clicks Sign in with Google]
    I --> J[OAuth flow]
    J --> K{Email matches invitation?}
    K -->|No| L[Error: Wrong email]
    K -->|Yes| M[Create User with role from invitation]
    M --> N[Mark invitation as ACCEPTED]
    N --> O[Redirect to /dashboard]
```

**Implementation:**

- Admin fills form: email, role, optional message
- System generates token: `crypto.randomBytes(32).toString('hex')`
- Email sent via Resend with invitation link
- Token stored in session during OAuth flow
- Validate email match after Google sign-in

---

### 3. Invitation Flow (Manual Link Sharing)

```mermaid
graph TD
    A[Admin creates invitation] --> B[System generates unique token]
    B --> C[Save to database]
    C --> D[Show invitation link in UI]
    D --> E[Admin copies and shares link manually]
    E --> F[Same flow as email invitation from step E onwards]
```

**Implementation:**

- Same as email flow, but skip email sending
- Show shareable link in UI: `https://app.crocova.com/auth/accept-invitation?token=xxx`
- Admin copies and shares via Slack, WhatsApp, etc.

---

### 4. Subsequent Login Flow

```mermaid
graph TD
    A[User goes to /auth/signin] --> B[Clicks Sign in with Google]
    B --> C[OAuth flow]
    C --> D{User exists?}
    D -->|No| E[Error: No invitation]
    D -->|Yes| F{Status = ACTIVE?}
    F -->|No| G[Error: Account pending/inactive]
    F -->|Yes| H[Update lastLoginAt]
    H --> I[Create session]
    I --> J[Redirect to /dashboard]
```

---

## File Structure

### Complete New Files (~50 files)

```
/Users/apolo/Desktop/crocova/crocova/

├── prisma/
│   ├── schema.prisma                       ✨ NEW - Database schema
│   └── seed.ts                             ✨ NEW - Optional seed data
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts                ✨ NEW - NextAuth API handler
│   │   ├── invitations/
│   │   │   ├── route.ts                    ✨ NEW - GET, POST invitations
│   │   │   └── [id]/
│   │   │       └── route.ts                ✨ NEW - PATCH, DELETE invitation
│   │   └── users/
│   │       ├── route.ts                    ✨ NEW - GET users
│   │       └── [id]/
│   │           └── route.ts                ✨ NEW - PATCH, DELETE user
│   │
│   └── [locale]/
│       ├── auth/
│       │   ├── signin/
│       │   │   └── page.tsx                ✨ NEW - Sign in page
│       │   ├── error/
│       │   │   └── page.tsx                ✨ NEW - Auth error page
│       │   ├── accept-invitation/
│       │   │   └── page.tsx                ✨ NEW - Accept invitation page
│       │   └── unauthorized/
│       │       └── page.tsx                ✨ NEW - Unauthorized page
│       │
│       └── dashboard/
│           ├── layout.tsx                  ✨ NEW - Dashboard layout
│           ├── page.tsx                    ✨ NEW - Dashboard home
│           ├── invitations/
│           │   ├── page.tsx                ✨ NEW - Manage invitations
│           │   └── new/
│           │       └── page.tsx            ✨ NEW - Send invitation
│           └── users/
│               └── page.tsx                ✨ NEW - Manage users
│
├── lib/
│   ├── auth.ts                             ✨ NEW - NextAuth configuration
│   ├── prisma.ts                           ✨ NEW - Prisma client singleton
│   ├── auth-utils.ts                       ✨ NEW - Auth helper functions
│   ├── email.ts                            ✨ NEW - Email sending utilities
│   └── audit.ts                            ✨ NEW - Audit logging utilities
│
├── components/
│   ├── auth/
│   │   ├── sign-in-button.tsx              ✨ NEW - Google sign in button
│   │   ├── sign-out-button.tsx             ✨ NEW - Sign out button
│   │   └── user-menu.tsx                   ✨ NEW - User dropdown menu
│   │
│   └── ui-v3/
│       ├── atoms/
│       │   └── avatar.tsx                  ✨ NEW - User avatar
│       │
│       ├── molecules/
│       │   ├── user-card.tsx               ✨ NEW - User info display
│       │   └── invitation-card.tsx         ✨ NEW - Invitation details
│       │
│       ├── organisms/
│       │   ├── protected-page-header.tsx   ✨ NEW - Header with user menu
│       │   ├── invitation-form.tsx         ✨ NEW - Send invitation form
│       │   ├── user-table.tsx              ✨ NEW - Users list table
│       │   └── invitation-table.tsx        ✨ NEW - Invitations list table
│       │
│       └── templates/
│           ├── signin-page.tsx             ✨ NEW - Sign in template
│           ├── accept-invitation-page.tsx  ✨ NEW - Accept invitation template
│           ├── dashboard-page.tsx          ✨ NEW - Dashboard template
│           └── invitations-page.tsx        ✨ NEW - Invitations template
│
├── hooks/
│   ├── use-session.ts                      ✨ NEW - Session hook wrapper
│   └── use-require-auth.ts                 ✨ NEW - Protected route hook
│
├── types/
│   ├── auth.ts                             ✨ NEW - Auth TypeScript types
│   └── next-auth.d.ts                      ✨ NEW - NextAuth type augmentation
│
├── middleware.ts                           🔄 MODIFIED - Add auth protection
├── locales/en/messages.json                🔄 MODIFIED - Add auth translations
└── locales/es/messages.json                🔄 MODIFIED - Add auth translations
```

---

## Component Reusability

### Existing Components to Reuse (10)

| Component     | Location                     | Reuse For                         |
| ------------- | ---------------------------- | --------------------------------- |
| Button        | atoms/button.tsx             | Sign in buttons, form submissions |
| Input         | atoms/input.tsx              | Email input, search fields        |
| Label         | atoms/label.tsx              | All form labels                   |
| Textarea      | atoms/textarea.tsx           | Invitation message field          |
| Dropdown      | atoms/dropdown.tsx           | Role selection, filters           |
| Logo          | atoms/logo.tsx               | Auth page branding                |
| FormField     | molecules/form-field.tsx     | All form fields with labels       |
| CardContainer | molecules/card-container.tsx | Auth forms, invitation cards      |
| PageHeader    | organisms/page-header.tsx    | Public auth pages                 |
| PageFooter    | organisms/page-footer.tsx    | All pages                         |

### New Components to Create (13)

#### Atoms (1)

- **Avatar** - Display user profile picture from Google OAuth

#### Molecules (2)

- **UserCard** - User info (name, email, role, status)
- **InvitationCard** - Invitation details (email, role, expiry, status)

#### Organisms (4)

- **ProtectedPageHeader** - Header with user menu for authenticated pages
- **InvitationForm** - Form to send invitations
- **UserTable** - Table to list and manage users
- **InvitationTable** - Table to list and manage invitations

#### Templates (4)

- **SigninPage** - Sign in page layout
- **AcceptInvitationPage** - Accept invitation layout
- **DashboardPage** - Dashboard layout
- **InvitationsPage** - Invitations management layout

#### Auth Components (2)

- **SignInButton** - Google OAuth button
- **SignOutButton** - Sign out button

---

## Phase-by-Phase Implementation

### Phase 1: Foundation Setup (Days 1-2)

#### Day 1: Database & Auth Core

**Tasks:**

1. Install dependencies

   ```bash
   npm install next-auth@beta @auth/prisma-adapter @prisma/client
   npm install -D prisma
   npm install react-icons date-fns zod resend
   ```

2. Initialize Prisma
   - Create `/prisma/schema.prisma` with full schema
   - Run `npx prisma generate`
   - Run `npx prisma db push` (development)
   - Or `npx prisma migrate dev --name init` (production-ready)

3. Set up environment variables
   - Copy `.env.example` to `.env`
   - Fill in:
     - `DATABASE_URL="postgresql://user:password@localhost:5432/crocova_dev"`
     - `NEXTAUTH_SECRET` (generate: `openssl rand -base64 32`)
     - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` (from Google Cloud Console)
     - `ADMIN_WHITELIST="admin@crocova.com,founder@crocova.com"`
     - `RESEND_API_KEY` (from resend.com)
     - `EMAIL_FROM="noreply@crocova.com"`

4. Create core files
   - `/lib/prisma.ts` - Prisma client singleton
   - `/lib/auth.ts` - NextAuth configuration with callbacks
   - `/app/api/auth/[...nextauth]/route.ts` - NextAuth API route

**Deliverables:**

- ✅ Database schema created
- ✅ Prisma client working
- ✅ NextAuth configured
- ✅ Google OAuth working

---

#### Day 2: Middleware & Auth Utilities

**Tasks:**

1. Update middleware
   - Combine locale routing with auth protection
   - Protect `/dashboard/*` routes
   - Allow public access to `/auth/*`
   - Example:
     ```typescript
     if (pathname.startsWith(`/${locale}/dashboard`)) {
       // Check if authenticated
       const session = await auth()
       if (!session) {
         return NextResponse.redirect(new URL(`/${locale}/auth/signin`, req.url))
       }
     }
     ```

2. Create auth utilities
   - `/lib/auth-utils.ts` - Helper functions
     - `isAdmin(user)`: Check if user is admin
     - `canAccessInvitations(user)`: Check permissions
     - `generateInvitationToken()`: Generate secure token
     - `validateInvitationToken(token)`: Check token validity

   - `/lib/audit.ts` - Audit logging
     - `logAudit(action, userId, metadata)`: Create audit log entry

   - `/lib/email.ts` - Email utilities (using Resend)
     - `sendInvitationEmail(email, token, inviterName)`: Send invitation
     - Email templates in HTML + plain text

3. Create custom hooks
   - `/hooks/use-session.ts` - Wrapper for NextAuth `useSession`
   - `/hooks/use-require-auth.ts` - Redirect if not authenticated

4. Create type definitions
   - `/types/auth.ts` - Auth-related types
   - `/types/next-auth.d.ts` - Extend NextAuth types with custom fields

**Deliverables:**

- ✅ Routes protected by middleware
- ✅ Auth utilities created
- ✅ Email system configured
- ✅ Type safety for auth

---

### Phase 2: Auth Pages & Components (Days 3-4)

#### Day 3: Basic Auth Components

**Tasks:**

1. Create Avatar atom
   - `/components/ui-v3/atoms/avatar.tsx`
   - Display user image from Google OAuth
   - Fallback to initials if no image
   - Sizes: sm, md, lg

2. Create auth components
   - `/components/auth/sign-in-button.tsx`
     - Google sign in button with icon
     - Loading state
     - Reuses Button atom

   - `/components/auth/sign-out-button.tsx`
     - Sign out button
     - Confirmation dialog (optional)

   - `/components/auth/user-menu.tsx`
     - Dropdown showing user info
     - Menu items: Dashboard, Settings, Sign Out
     - Reuses Dropdown atom and Avatar atom

3. Create ProtectedPageHeader organism
   - `/components/ui-v3/organisms/protected-page-header.tsx`
   - Enhanced version of PageHeader
   - Shows UserMenu when authenticated
   - Shows navigation links for dashboard

4. Update i18n messages
   - Add auth translations to `/locales/en/messages.json`:
     ```json
     {
       "auth": {
         "signin": {
           "title": "Sign in to Crocova",
           "subtitle": "This platform is invitation-only",
           "button": "Sign in with Google",
           "noInvitation": "Don't have an invitation? Contact an administrator."
         },
         "invitation": {
           "title": "You've been invited!",
           "acceptButton": "Accept & Sign in with Google",
           "invalidToken": "This invitation is invalid or has expired",
           "fromLabel": "Invited by",
           "roleLabel": "Role",
           "messageLabel": "Message"
         },
         ...
       }
     }
     ```
   - Mirror translations in `/locales/es/messages.json`

**Deliverables:**

- ✅ Avatar atom
- ✅ Sign in/out buttons
- ✅ User menu dropdown
- ✅ Protected page header
- ✅ Auth translations

---

#### Day 4: Auth Pages

**Tasks:**

1. Create SigninPage template
   - `/components/ui-v3/templates/signin-page.tsx`
   - Layout: PageHeader + CardContainer + Sign in button + PageFooter
   - Shows "Invitation only" message
   - Simple, clean design

2. Create auth pages
   - `/app/[locale]/auth/signin/page.tsx`
     - Uses SigninPage template
     - Handles OAuth redirect

   - `/app/[locale]/auth/error/page.tsx`
     - Display auth errors
     - Different messages based on error type
     - Link to sign in page

   - `/app/[locale]/auth/unauthorized/page.tsx`
     - "Access Denied" message
     - Link back to home or sign in

3. Create AcceptInvitationPage template
   - `/components/ui-v3/templates/accept-invitation-page.tsx`
   - Shows invitation details (from, role, message)
   - "Accept & Sign in" button
   - Token validation logic

4. Create accept invitation page
   - `/app/[locale]/auth/accept-invitation/page.tsx`
   - Query param: `?token=xxx`
   - Validate token server-side
   - Store token in cookie/session for OAuth callback
   - If invalid: show error
     - If valid: show invitation details + sign in button

**Deliverables:**

- ✅ Sign in page
- ✅ Error page
- ✅ Unauthorized page
- ✅ Accept invitation page
- ✅ Token validation logic

---

### Phase 3: Invitation System (Days 5-6)

#### Day 5: Invitation API & Components

**Tasks:**

1. Create invitation API routes
   - `/app/api/invitations/route.ts`
     - **GET**: List invitations (admin only)
       - Filter by status, email
       - Pagination support
     - **POST**: Create invitation (admin only)
       - Validate email, role
       - Generate token
       - Send email OR return link
       - Create audit log entry

   - `/app/api/invitations/[id]/route.ts`
     - **PATCH**: Update invitation (admin only)
       - Resend email
       - Change expiry date
     - **DELETE**: Revoke invitation (admin only)
       - Mark as REVOKED
       - Create audit log entry

2. Create InvitationCard molecule
   - `/components/ui-v3/molecules/invitation-card.tsx`
   - Display: email, role, status, created date, expires date
   - Actions: Resend, Revoke (if pending)
   - Reuses CardContainer

3. Create InvitationForm organism
   - `/components/ui-v3/organisms/invitation-form.tsx`
   - Fields: email (Input), role (Dropdown), message (Textarea)
   - Toggle: "Send via email" or "Generate link only"
   - Submit button
   - Validation with Zod
   - On success: Show link if manual, or success message if email

4. Create InvitationTable organism
   - `/components/ui-v3/organisms/invitation-table.tsx`
   - Columns: Email, Role, Status, Sent By, Expires, Actions
   - Actions: Resend, Revoke, Copy Link
   - Pagination
   - Status badges (Pending: yellow, Accepted: green, Expired: red)

**Deliverables:**

- ✅ Invitation API routes
- ✅ InvitationCard molecule
- ✅ InvitationForm organism
- ✅ InvitationTable organism

---

#### Day 6: Invitation Management Pages

**Tasks:**

1. Create InvitationsPage template
   - `/components/ui-v3/templates/invitations-page.tsx`
   - Layout: ProtectedPageHeader + SectionHeader + InvitationTable + PageFooter
   - Filter controls (status, search)
   - "New Invitation" button

2. Create invitation pages
   - `/app/[locale]/dashboard/invitations/page.tsx`
     - List all invitations
     - Uses InvitationsPage template
     - Server-side data fetching
     - Real-time status updates

   - `/app/[locale]/dashboard/invitations/new/page.tsx`
     - Uses InvitationForm organism
     - Send new invitation
     - Show success message with link (if manual)
     - Redirect to invitations list after email sent

3. Email templates
   - Create HTML email template
   - Plain text fallback
   - Branded with Crocova logo
   - Clear call-to-action button
   - Invitation details
   - Expiry warning

**Deliverables:**

- ✅ Invitations list page
- ✅ Send invitation page
- ✅ Email templates
- ✅ Manual link sharing UI

---

### Phase 4: Dashboard & User Management (Days 7-8)

#### Day 7: User Management API & Components

**Tasks:**

1. Create user API routes
   - `/app/api/users/route.ts`
     - **GET**: List users (admin only)
       - Filter by role, status
       - Search by name, email
       - Pagination

   - `/app/api/users/[id]/route.ts`
     - **PATCH**: Update user (admin only)
       - Change role (USER ↔ ADMIN)
       - Change status (ACTIVE ↔ INACTIVE)
       - Create audit log entry
     - **DELETE**: Delete user (admin only)
       - Soft delete (mark as deleted)
       - Create audit log entry

2. Create UserCard molecule
   - `/components/ui-v3/molecules/user-card.tsx`
   - Display: avatar, name, email, role, status, last login
   - Reuses Avatar atom and CardContainer

3. Create UserTable organism
   - `/components/ui-v3/organisms/user-table.tsx`
   - Columns: Avatar, Name, Email, Role, Status, Last Login, Actions
   - Actions: Edit Role, Activate/Deactivate, Delete
   - Role badges (Admin: purple, User: blue, Pending: gray)
   - Status badges (Active: green, Inactive: red, Pending: yellow)
   - Inline editing for role/status
   - Confirmation modals for destructive actions

**Deliverables:**

- ✅ User API routes
- ✅ UserCard molecule
- ✅ UserTable organism

---

#### Day 8: Dashboard Pages

**Tasks:**

1. Create DashboardPage template
   - `/components/ui-v3/templates/dashboard-page.tsx`
   - Layout: ProtectedPageHeader + Sidebar + Main Content + PageFooter
   - Sidebar navigation:
     - Dashboard Home
     - Manage Users (admin only)
     - Manage Invitations (admin only)
     - Settings (future)

2. Create dashboard layout
   - `/app/[locale]/dashboard/layout.tsx`
   - Shared layout for all dashboard pages
   - Sidebar navigation
   - Role-based navigation items

3. Create dashboard home page
   - `/app/[locale]/dashboard/page.tsx`
   - Overview stats:
     - Total users
     - Active users
     - Pending invitations
     - Recent activity
   - Reuses StatCard molecule
   - Quick actions:
     - Invite User (admin only)
     - View Users
     - View Invitations

4. Create users management page
   - `/app/[locale]/dashboard/users/page.tsx`
   - Uses UserTable organism
   - Filter and search controls
   - Export to CSV (optional)

**Deliverables:**

- ✅ Dashboard layout
- ✅ Dashboard home page
- ✅ Users management page
- ✅ Navigation working

---

### Phase 5: Testing & Polish (Day 9)

#### Day 9: End-to-End Testing & Refinement

**Tasks:**

1. Test all flows
   - ✅ Admin bootstrap (first admin login)
   - ✅ Admin creates invitation (email)
   - ✅ Admin creates invitation (manual link)
   - ✅ User accepts invitation via email
   - ✅ User accepts invitation via link
   - ✅ User signs in (subsequent logins)
   - ✅ Invalid/expired invitation handling
   - ✅ Wrong email during OAuth (invitation mismatch)
   - ✅ Admin manages users (role change, deactivate)
   - ✅ Admin manages invitations (resend, revoke)
   - ✅ Unauthorized access attempts
   - ✅ Route protection (middleware)

2. Error handling
   - Graceful error messages
   - User-friendly error pages
   - Log errors server-side
   - Don't leak sensitive info

3. UI/UX polish
   - Loading states
   - Success/error toasts
   - Confirmation modals
   - Empty states (no users, no invitations)
   - Responsive design
   - Accessibility (ARIA labels, keyboard navigation)

4. Security audit
   - ✅ Tokens are cryptographically secure
   - ✅ Tokens expire after 7 days
   - ✅ Tokens are single-use
   - ✅ Admin-only routes protected
   - ✅ API routes validate auth
   - ✅ Audit logs created for critical actions
   - ✅ No sensitive data in logs/responses
   - ✅ CSRF protection (NextAuth handles this)

5. Documentation
   - README updates
   - Environment variable docs
   - Deployment guide
   - Admin user guide

**Deliverables:**

- ✅ All flows tested
- ✅ Error handling complete
- ✅ UI polished
- ✅ Security verified
- ✅ Documentation complete

---

## Environment Variables

### Required Variables

```env
# ============================================
# DATABASE
# ============================================
DATABASE_URL="postgresql://username:password@localhost:5432/crocova_dev?schema=public"

# Production example (Vercel Postgres):
# DATABASE_URL="postgres://default:xxx@xxx.postgres.vercel-storage.com/verceldb"

# ============================================
# NEXTAUTH.JS AUTHENTICATION
# ============================================
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="YOUR_SECRET_HERE_GENERATE_WITH_OPENSSL"

# Generate NEXTAUTH_SECRET:
# openssl rand -base64 32

# Admin whitelist (comma-separated emails for bootstrap)
ADMIN_WHITELIST="admin@crocova.com,founder@crocova.com"

# ============================================
# OAUTH PROVIDERS
# ============================================
# Google OAuth 2.0
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"

# ============================================
# EMAIL (Resend)
# ============================================
RESEND_API_KEY="re_xxxxxxxxxxxxx"
EMAIL_FROM="noreply@crocova.com"

# ============================================
# APPLICATION
# ============================================
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project: "Crocova"
3. Enable APIs: "Google+ API"
4. Create OAuth 2.0 Credentials:
   - Type: Web application
   - Name: "Crocova Web App"
   - Authorized JavaScript origins:
     - `http://localhost:3000` (development)
     - `https://yourdomain.com` (production)
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - `https://yourdomain.com/api/auth/callback/google` (production)
5. Copy Client ID and Client Secret to `.env`

### Resend Email Setup

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (or use resend.dev for testing)
3. Create API key
4. Copy to `.env` as `RESEND_API_KEY`

---

## Security Considerations

### 1. Token Security

- ✅ Use `crypto.randomBytes(32).toString('hex')` for invitation tokens
- ✅ Store tokens hashed? No - we need to look them up. Use unique index + SSL.
- ✅ Set expiration dates (default 7 days)
- ✅ Mark as ACCEPTED after use (prevent reuse)
- ✅ Clean up expired tokens with cron job (optional)

### 2. OAuth Security

- ✅ Validate email domain (optional: restrict to specific domains)
- ✅ Check `emailVerified` from Google OAuth
- ✅ Verify state parameter (NextAuth handles this)

### 3. API Security

- ✅ All `/api/invitations/*` routes require admin auth
- ✅ All `/api/users/*` routes require admin auth
- ✅ Validate request body with Zod schemas
- ✅ Rate limiting (future: implement with Upstash or Vercel KV)

### 4. Route Protection

- ✅ Middleware protects `/dashboard/*` routes
- ✅ Server components fetch auth session
- ✅ API routes validate session
- ✅ Client-side checks are supplementary, not primary

### 5. Session Security

- ✅ Database sessions (can revoke)
- ✅ Session timeout (default 30 days, configurable)
- ✅ Secure cookies (httpOnly, secure in production)

### 6. Audit Logging

- ✅ Log all authentication events (login, logout)
- ✅ Log invitation creation, acceptance, revocation
- ✅ Log user role/status changes
- ✅ Store IP address and user agent
- ✅ Never log passwords or tokens

### 7. Error Handling

- ✅ Generic error messages to users
- ✅ Detailed errors in server logs only
- ✅ Never expose stack traces in production

### 8. Data Privacy

- ✅ Don't expose user tokens in API responses
- ✅ Don't expose invitation tokens except to creator
- ✅ GDPR compliance: user can request data deletion

---

## Testing Checklist

### Authentication Flows

- [ ] **Admin Bootstrap**
  - [ ] Admin email in whitelist can sign in
  - [ ] Auto-creates user with ADMIN role
  - [ ] Redirects to dashboard
  - [ ] Non-whitelisted email cannot bootstrap

- [ ] **Invitation Creation (Email)**
  - [ ] Admin can create invitation
  - [ ] Email is sent
  - [ ] Token is generated and stored
  - [ ] Expiry is set to 7 days
  - [ ] Audit log created

- [ ] **Invitation Creation (Manual Link)**
  - [ ] Admin can create invitation
  - [ ] Link is displayed in UI
  - [ ] Link is copyable
  - [ ] No email sent

- [ ] **Accept Invitation**
  - [ ] Valid token shows invitation details
  - [ ] Invalid token shows error
  - [ ] Expired token shows error
  - [ ] User can sign in with Google
  - [ ] Email must match invitation
  - [ ] User created with correct role
  - [ ] Invitation marked as ACCEPTED
  - [ ] Redirects to dashboard

- [ ] **Subsequent Login**
  - [ ] User can sign in with Google
  - [ ] Active users can access dashboard
  - [ ] Inactive users see error
  - [ ] Pending users see error
  - [ ] Non-invited users see error

### Authorization

- [ ] **Route Protection**
  - [ ] Unauthenticated users redirected to sign in
  - [ ] `/dashboard/*` requires auth
  - [ ] `/auth/*` is public
  - [ ] `/` (home) is public

- [ ] **Role-Based Access**
  - [ ] Only admins can access `/dashboard/users`
  - [ ] Only admins can access `/dashboard/invitations`
  - [ ] Regular users cannot access admin pages
  - [ ] API routes enforce admin-only access

### User Management

- [ ] **Admin Actions**
  - [ ] Admin can change user role
  - [ ] Admin can activate/deactivate user
  - [ ] Admin can delete user
  - [ ] Audit logs created for all actions

- [ ] **Invitation Management**
  - [ ] Admin can view all invitations
  - [ ] Admin can resend invitation
  - [ ] Admin can revoke invitation
  - [ ] Invitation status updates correctly

### Edge Cases

- [ ] **Expired Invitations**
  - [ ] Expired invitations cannot be accepted
  - [ ] Cron job marks expired invitations (optional)

- [ ] **Duplicate Invitations**
  - [ ] Cannot create invitation for existing user
  - [ ] Can create new invitation if previous expired/revoked

- [ ] **Email Mismatch**
  - [ ] User signs in with different email than invitation
  - [ ] Shows error message
  - [ ] Invitation not consumed

- [ ] **Token Reuse**
  - [ ] Accepted invitation token cannot be reused
  - [ ] Shows "already accepted" message

### Security

- [ ] **Token Generation**
  - [ ] Tokens are cryptographically secure
  - [ ] Tokens are unique
  - [ ] Tokens are 64 characters (32 bytes hex)

- [ ] **Session Management**
  - [ ] Sessions stored in database
  - [ ] Sessions expire after timeout
  - [ ] Sign out clears session

- [ ] **Audit Logging**
  - [ ] All critical actions logged
  - [ ] Logs include timestamp, user, action, metadata
  - [ ] Logs are queryable

---

## Implementation Timeline

### Week 1: Foundation & Core Auth (5 days)

- **Day 1**: Database setup, Prisma schema, migrations
- **Day 2**: NextAuth configuration, middleware, auth utilities
- **Day 3**: Auth components (buttons, user menu, avatar)
- **Day 4**: Auth pages (signin, error, accept invitation)
- **Day 5**: Testing auth flows, bug fixes

### Week 2: Invitations & User Management (4 days)

- **Day 6**: Invitation API routes, components (form, table, card)
- **Day 7**: Invitation pages, email templates, manual link sharing
- **Day 8**: User API routes, components (table, card)
- **Day 9**: Dashboard pages, user management

### Week 3: Polish & Launch (1 day)

- **Day 10**: End-to-end testing, UI polish, documentation, security audit

**Total Estimated Time**: 10 days full-time work

---

## Post-Implementation Features (Future)

### Phase 6: Email Templates & Notifications

- React Email for beautiful email templates
- Email notifications for:
  - Invitation accepted
  - User role changed
  - New user invited (admins)

### Phase 7: Advanced User Management

- User profiles
- User settings
- Account deletion requests
- Export user data (GDPR)

### Phase 8: Audit Log UI

- Admin can view audit logs
- Filter by action, user, date
- Export logs to CSV

### Phase 9: Rate Limiting

- Implement rate limiting with Upstash
- Protect API routes from abuse
- Per-user and per-IP limits

### Phase 10: Two-Factor Authentication

- Optional 2FA for admins
- TOTP (Google Authenticator)
- Backup codes

---

## Appendix: Code Snippets

### A. Prisma Client Singleton (`/lib/prisma.ts`)

```typescript
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

### B. Generate Invitation Token (`/lib/auth-utils.ts`)

```typescript
import crypto from "crypto"

export function generateInvitationToken(): string {
  return crypto.randomBytes(32).toString("hex")
}

export function getInvitationExpiry(): Date {
  const expiry = new Date()
  expiry.setDate(expiry.getDate() + 7) // 7 days from now
  return expiry
}
```

### C. Send Invitation Email (`/lib/email.ts`)

```typescript
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendInvitationEmail(
  email: string,
  token: string,
  inviterName: string,
  role: string
) {
  const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invitation?token=${token}`

  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: `You've been invited to Crocova`,
    html: `
      <h1>You've been invited to Crocova!</h1>
      <p>${inviterName} has invited you to join Crocova as a ${role}.</p>
      <p>Click the button below to accept your invitation:</p>
      <a href="${invitationUrl}" style="background: #a800b7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
        Accept Invitation
      </a>
      <p>This invitation will expire in 7 days.</p>
      <p>If you didn't expect this invitation, you can safely ignore this email.</p>
    `,
    text: `
      You've been invited to Crocova!

      ${inviterName} has invited you to join Crocova as a ${role}.

      Accept your invitation here: ${invitationUrl}

      This invitation will expire in 7 days.
    `,
  })
}
```

### D. Middleware with Auth Protection (`/middleware.ts`)

```typescript
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { auth } from "@/lib/auth"

import { defaultLocale, locales } from "./i18n/config"

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // 1. LOCALE HANDLING (existing)
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (!pathnameHasLocale) {
    const locale = defaultLocale
    request.nextUrl.pathname = `/${locale}${pathname}`
    return NextResponse.redirect(request.nextUrl)
  }

  // 2. AUTH PROTECTION (new)
  const locale = pathname.split("/")[1] as string

  // Protected routes
  const isProtectedRoute = pathname.startsWith(`/${locale}/dashboard`)

  if (isProtectedRoute) {
    const session = await auth()

    if (!session?.user) {
      // Not authenticated - redirect to signin
      const signinUrl = new URL(`/${locale}/auth/signin`, request.url)
      signinUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(signinUrl)
    }

    // Check if user is active
    if (session.user.status !== "ACTIVE") {
      return NextResponse.redirect(new URL(`/${locale}/auth/unauthorized`, request.url))
    }

    // Admin-only routes
    const isAdminRoute = pathname.includes("/users") || pathname.includes("/invitations")
    if (isAdminRoute && session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL(`/${locale}/auth/unauthorized`, request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*|favicon.ico).*)"],
}
```

### E. NextAuth Configuration (`/lib/auth.ts`)

```typescript
import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"

import { PrismaAdapter } from "@auth/prisma-adapter"
import type { UserRole, UserStatus } from "@prisma/client"

import { prisma } from "@/lib/prisma"

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false

      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
        include: { invitation: true },
      })

      // Case 1: User already exists
      if (existingUser) {
        // Update last login
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { lastLoginAt: new Date() },
        })

        // Check if active
        if (existingUser.status !== "ACTIVE") {
          return false // Redirect to error page
        }

        return true
      }

      // Case 2: Admin whitelist (bootstrap)
      const adminWhitelist = process.env.ADMIN_WHITELIST?.split(",") || []
      if (adminWhitelist.includes(user.email)) {
        await prisma.user.create({
          data: {
            email: user.email,
            name: user.name,
            image: user.image,
            role: "ADMIN",
            status: "ACTIVE",
            emailVerified: new Date(),
          },
        })
        return true
      }

      // Case 3: Check for pending invitation
      // TODO: Get invitation token from session/cookie
      const invitationToken = null // Get from session

      if (invitationToken) {
        const invitation = await prisma.invitation.findUnique({
          where: { token: invitationToken },
        })

        if (
          invitation &&
          invitation.email === user.email &&
          invitation.status === "PENDING" &&
          invitation.expiresAt > new Date()
        ) {
          // Create user from invitation
          await prisma.user.create({
            data: {
              email: user.email,
              name: user.name,
              image: user.image,
              role: invitation.role,
              status: "ACTIVE",
              emailVerified: new Date(),
              invitationId: invitation.id,
            },
          })

          // Mark invitation as accepted
          await prisma.invitation.update({
            where: { id: invitation.id },
            data: {
              status: "ACCEPTED",
              acceptedAt: new Date(),
            },
          })

          return true
        }
      }

      // Case 4: No invitation found
      return false
    },

    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
        session.user.role = user.role as UserRole
        session.user.status = user.status as UserStatus
      }
      return session
    },
  },
  session: {
    strategy: "database",
  },
})
```

---

## Success Criteria

### Must Have (MVP)

- ✅ Admin can sign in with Google (bootstrap)
- ✅ Admin can send invitations via email
- ✅ Admin can generate manual invitation links
- ✅ Users can accept invitations and sign in
- ✅ Dashboard shows user list
- ✅ Admin can manage users (role, status)
- ✅ Admin can manage invitations (resend, revoke)
- ✅ Routes are protected by auth middleware
- ✅ i18n works for all auth pages

### Nice to Have (Post-MVP)

- ⬜ Email templates with React Email
- ⬜ Audit log UI for admins
- ⬜ Rate limiting on API routes
- ⬜ User profile pages
- ⬜ Two-factor authentication

---

## Notes

- **Database**: PostgreSQL is production-ready and recommended
- **Email**: Resend is simple and has generous free tier
- **OAuth**: Google only for now, can add GitHub/Microsoft later
- **Session**: Database sessions for better control and revocation
- **Tokens**: 64-character hex tokens (32 random bytes)
- **Expiry**: 7 days default, configurable
- **Audit**: Log all critical actions for security and compliance

---

## References

- [NextAuth v5 Docs](https://authjs.dev/)
- [Prisma Docs](https://www.prisma.io/docs)
- [Resend Docs](https://resend.com/docs)
- [Google OAuth Setup](https://console.cloud.google.com/)

---

**End of Implementation Plan**

Last Updated: 2025-11-17
Version: 1.0
Status: Ready for Implementation
