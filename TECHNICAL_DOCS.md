# 📘 GRC Platform - Technical Documentation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Database Schema](#database-schema)
3. [API Reference](#api-reference)
4. [Authentication & Authorization](#authentication--authorization)
5. [Deployment Guide](#deployment-guide)
6. [Configuration Options](#configuration-options)

---

## Architecture Overview

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | Next.js 16 | React framework with App Router |
| Styling | Tailwind CSS | Utility-first CSS |
| State | React Query | Server state management |
| Forms | Zod | Schema validation |
| Database | Prisma | Type-safe ORM |
| DB Engine | SQLite (dev) / PostgreSQL (prod) | Data storage |
| Testing | Playwright | E2E testing |
| Monitoring | Sentry | Error tracking |

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Browser   │  │   Mobile    │  │   Tablet    │  │   Desktop   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           PRESENTATION LAYER                             │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      Next.js App Router                          │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │   │
│  │  │  Pages   │  │Components│  │  Hooks   │  │  Utils   │        │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           BUSINESS LAYER                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐      │
│  │  Server Actions  │  │   Validations    │  │    Workflows     │      │
│  │  (src/actions/)  │  │  (Zod Schemas)   │  │  (Transitions)   │      │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘      │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            DATA LAYER                                    │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐      │
│  │   Prisma Client  │  │   DB Migrations  │  │    Seed Data     │      │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘      │
│                              │                                           │
│                              ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │              SQLite (dev) / PostgreSQL (prod)                    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│  Organization   │───┬───│      User       │───────│   AuditLog      │
└─────────────────┘   │   └─────────────────┘       └─────────────────┘
         │            │            │
         │            │            │
         ▼            │            ▼
┌─────────────────┐   │   ┌─────────────────┐       ┌─────────────────┐
│    Control      │───┼───│    Evidence     │       │ ReviewComment   │
└─────────────────┘   │   └─────────────────┘       └─────────────────┘
         │            │
         │            │            
         ▼            │            
┌─────────────────┐   │   ┌─────────────────┐       ┌─────────────────┐
│      Risk       │───┘   │     Policy      │       │     Audit       │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                                             │
┌─────────────────┐       ┌─────────────────┐       ┌───────┴─────────┐
│     Vendor      │       │   Integration   │       │  EvidenceTask   │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                    │
┌─────────────────┐       ┌────────┴────────┐       ┌─────────────────┐
│  VaultDocument  │       │  AutomatedTest  │       │   Framework     │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

### Core Models

#### Organization
```prisma
model Organization {
  id        String   @id @default(cuid())
  name      String
  type      String   // CLIENT, AUDIT_FIRM
  domain    String?
  users     User[]
  controls  Control[]
  policies  Policy[]
  risks     Risk[]
  audits    Audit[]
  vendors   Vendor[]
  ...
}
```

#### User Roles
```typescript
enum SystemRole {
  PLATFORM_ADMIN     // Full system access
  ORG_ADMIN          // Organization admin
  CONTROL_OWNER      // Manages assigned controls
  INTERNAL_AUDITOR   // Reviews and approves
  EXTERNAL_AUDITOR   // Certification audits
  READ_ONLY_VIEWER   // View-only access
}
```

#### Control Status Workflow
```
DRAFT → EVIDENCE_SUBMITTED → INTERNAL_REVIEW → INTERNAL_APPROVED → EXTERNAL_REVIEW → EXTERNAL_ACCEPTED → CLOSED
  │            │                    │                                      │
  └────────────┴────────────────────┴──────────────────────────────────────┘
                              (REJECTED - back to DRAFT)
```

---

## API Reference

### Server Actions

All data operations use Next.js Server Actions located in `src/actions/`.

#### Vendors

| Action | Description | Parameters |
|--------|-------------|------------|
| `getVendors(orgId)` | List all vendors | organizationId |
| `createVendor(orgId, data)` | Create vendor | organizationId, vendor data |
| `updateVendor(id, data)` | Update vendor | vendorId, update data |
| `deleteVendor(id)` | Delete vendor | vendorId |
| `assessVendor(id, risk)` | Assess vendor risk | vendorId, riskLevel |
| `getVendorStats(orgId)` | Get statistics | organizationId |

#### Controls

| Action | Description | Parameters |
|--------|-------------|------------|
| `getControls(orgId)` | List controls | organizationId |
| `getControlDetails(id, orgId)` | Get single control | controlId, orgId |
| `updateControlStatus(id, status, ...)` | Change status | id, status, userId, role |

#### Evidence Tasks

| Action | Description | Parameters |
|--------|-------------|------------|
| `getEvidenceTasks(orgId)` | List tasks | organizationId |
| `createEvidenceTask(orgId, data)` | Create task | organizationId, task data |
| `submitEvidence(id)` | Submit for review | taskId |
| `reviewEvidence(id, approved)` | Approve/reject | taskId, boolean |

#### Automated Tests

| Action | Description | Parameters |
|--------|-------------|------------|
| `getAutomatedTests(orgId)` | List tests | organizationId |
| `runTest(id)` | Run single test | testId |
| `runAllTests(orgId)` | Run all tests | organizationId |
| `getTestStats(orgId)` | Get pass/fail stats | organizationId |

---

## Authentication & Authorization

### Current Implementation (Mock)

The platform currently uses a mock authentication system for development:

```typescript
// src/lib/auth-context.tsx
const MOCK_USERS = {
  ORG_ADMIN: { email: 'admin@acme.com', ... },
  CONTROL_OWNER: { email: 'bob@acme.com', ... },
  // ...
}
```

### Production Recommendations

For production, implement:

1. **NextAuth.js** with providers:
   - Email/Password
   - Google OAuth
   - Microsoft Azure AD
   - SAML/SSO for enterprise

2. **JWT Tokens** with:
   - Access token (15 min expiry)
   - Refresh token (7 days)
   - Secure HTTP-only cookies

3. **Role-Based Access Control**:
```typescript
// Middleware check
if (!user.roles.includes(requiredRole)) {
  return redirect('/unauthorized');
}
```

---

## Deployment Guide

### Development

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Create database
npx prisma db push

# Seed data
npm run db:seed

# Start dev server
npm run dev
```

### Production with Docker

```bash
# Build image
docker build -t grc-platform .

# Run with Docker Compose
docker-compose up -d
```

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:pass@host:5432/grc"

# Sentry
SENTRY_DSN="https://xxx@sentry.io/xxx"
NEXT_PUBLIC_SENTRY_DSN="https://xxx@sentry.io/xxx"

# Application
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://your-domain.com"
```

### Cloud Deployment Options

| Provider | Configuration |
|----------|---------------|
| Vercel | Zero-config deploy |
| AWS ECS | Docker container |
| Google Cloud Run | Serverless container |
| Digital Ocean | App Platform |

---

## Configuration Options

### next.config.ts

```typescript
const nextConfig = {
  output: 'standalone',  // For Docker
  images: {
    remotePatterns: [...],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};
```

### Prisma Configuration

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"  // Change to "postgresql" for prod
  url      = env("DATABASE_URL")
}
```

### React Query Configuration

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,      // 30 seconds
      gcTime: 5 * 60 * 1000,     // 5 minutes
      retry: 3,
    },
  },
});
```

---

## Security Considerations

### Implemented
- ✅ Security headers (X-Frame-Options, CSP, etc.)
- ✅ Rate limiting middleware
- ✅ Input validation with Zod
- ✅ Role-based access control
- ✅ Audit logging

### Production Recommendations
- 🔲 Implement proper authentication (NextAuth.js)
- 🔲 Add CSRF protection
- 🔲 Enable Content Security Policy
- 🔲 Implement field-level encryption
- 🔲 Add IP whitelisting for admin actions
- 🔲 Regular security audits

---

## Monitoring & Observability

### Error Tracking (Sentry)
- Client-side errors captured
- Server-side errors tracked
- Performance monitoring

### Logging
- Console logging in development
- Structured JSON logs for production
- Audit logs in database

### Health Checks
```
GET /api/health
Response: { status: 'healthy', timestamp: '...' }
```

---

## Extending the Platform

### Adding a New Module

1. **Create Prisma Model** (`prisma/schema.prisma`)
2. **Generate Migration** (`npx prisma migrate dev`)
3. **Create Server Actions** (`src/actions/new-module.ts`)
4. **Create Page** (`src/app/(protected)/new-module/page.tsx`)
5. **Add React Query Hooks** (`src/hooks/use-new-module.ts`)
6. **Add to Sidebar** (`src/components/layout/sidebar.tsx`)

### Adding a New Integration

1. Create integration config in `src/integrations/`
2. Implement OAuth flow if needed
3. Create sync function for evidence collection
4. Add to integrations page

---

*Documentation Version: 1.0 | Last Updated: January 2026*
