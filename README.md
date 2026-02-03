# 🛡️ GRC Platform

A comprehensive Governance, Risk, and Compliance (GRC) platform built with Next.js 16, Prisma, and TypeScript.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Testing](#testing)
- [Contributing](#contributing)

## ✨ Features

### Core Modules
- **Dashboard** - Real-time compliance overview with statistics
- **Controls** - Manage compliance controls across multiple frameworks
- **Policies** - Document and track security policies
- **Risks** - Risk assessment and tracking with heat maps
- **Audits** - Internal and external audit management
- **Vendors** - Third-party vendor risk management
- **Evidence Tasks** - Evidence collection and management
- **Automated Tests** - Continuous compliance monitoring
- **Integrations** - Connect cloud providers and tools
- **Trust Vault** - Secure document storage

### Technical Features
- 🔐 Role-based access control (RBAC)
- 📊 Real-time compliance scoring
- 🔄 React Query for data caching
- 🎨 Premium UI with Tailwind CSS
- 🔔 Toast notifications
- ✅ Form validation with Zod
- 🧪 E2E testing with Playwright
- 📦 Docker support
- 🐛 Sentry error tracking

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 |
| Language | TypeScript |
| Database | SQLite (dev) / PostgreSQL (prod) |
| ORM | Prisma |
| Styling | Tailwind CSS |
| State | React Query |
| Validation | Zod |
| Testing | Playwright |
| Deployment | Docker |
| Monitoring | Sentry |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation (Production-Grade Setup)

This project uses **PostgreSQL** (via Docker) to ensure production readiness, auditability, and data integrity.

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-org/grc-platform.git
    cd grc-platform
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Start the Database**
    This project requires Docker to run the PostgreSQL database.
    ```bash
    # Ensure Docker Desktop is running, then run:
    ./init-db.sh
    ```
    *This script creates the container, migrates the schema, and seeds sample data.*

4.  **Start the application**
    ```bash
    npm run dev
    ```

5.  **Open your browser**
    Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@acme.com | password123 |
| Control Owner | bob@acme.com | password123 |
| Internal Auditor | carol@acme.com | password123 |
| External Auditor | dave@trustguard.com | password123 |

## 📁 Project Structure

```
grc-platform/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── (protected)/  # Authenticated routes
│   │   ├── api/          # API routes
│   │   └── login/        # Auth pages
│   ├── actions/          # Server actions
│   ├── components/       # React components
│   │   ├── layout/       # Layout components
│   │   └── ui/           # UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and config
│   └── types/            # TypeScript types
├── prisma/
│   ├── schema.prisma     # Database schema (PostgreSQL)
│   └── seed.ts           # Seed data
├── e2e/                  # E2E tests
├── public/               # Static assets
└── docker-compose.yml    # Database Container Config
```

## 🔧 Environment Variables

The `init-db.sh` script automatically configures `.env`. 

```env
# Database (PostgreSQL via Docker)
# Port 5433 is used to avoid conflict with local Postgres
DATABASE_URL="postgresql://grc_user:grc_password@localhost:5433/grc_db?schema=public"

# Sentry (optional)
NEXT_PUBLIC_SENTRY_DSN=""
SENTRY_DSN=""

# Node
NODE_ENV="development"
```

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test:e2e` | Run Playwright tests |
| `npx prisma studio` | Open Prisma Studio |
| `npx prisma db seed` | Seed the database |

## 🐳 Deployment

### Docker

1. **Build the image**
   ```bash
   docker build -t grc-platform .
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

### Manual Deployment

1. **Build**
   ```bash
   npm run build
   ```

2. **Start**
   ```bash
   npm run start
   ```

## 🧪 Testing

### E2E Tests

```bash
# Install browsers
npx playwright install

# Run tests
npx playwright test

# Run with UI
npx playwright test --ui
```

### Test Files
- `e2e/auth.spec.ts` - Authentication tests
- `e2e/dashboard.spec.ts` - Dashboard navigation tests
- `e2e/crud.spec.ts` - CRUD operation tests

## 📊 Database Schema

### Core Models
- `Organization` - Companies and audit firms
- `User` - Users with roles
- `Control` - Compliance controls
- `Policy` - Security policies
- `Risk` - Risk assessments
- `Audit` - Audit engagements
- `Vendor` - Third-party vendors
- `Integration` - Connected services
- `EvidenceTask` - Evidence collection tasks
- `AutomatedTest` - Compliance tests
- `VaultDocument` - Secure documents

## 🔐 Role-Based Access

| Role | Permissions |
|------|-------------|
| Platform Admin | Full system access |
| Org Admin | Full organization access |
| Control Owner | Manage assigned controls |
| Internal Auditor | Review controls, approve evidence |
| External Auditor | Certification audits |
| Read-Only Viewer | View-only access |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ for compliance professionals
