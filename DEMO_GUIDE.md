# 🛡️ GRC Platform - Demo Guide & Feature Walkthrough

## Table of Contents
1. [Platform Overview](#platform-overview)
2. [User Roles & Permissions](#user-roles--permissions)
3. [Feature Walkthrough](#feature-walkthrough)
4. [Demo Script for Clients](#demo-script-for-clients)
5. [Key Value Propositions](#key-value-propositions)
6. [Common Client Questions](#common-client-questions)

---

## Platform Overview

### What is GRC?
**Governance, Risk, and Compliance (GRC)** is a framework that helps organizations:
- **Governance**: Establish policies and procedures
- **Risk**: Identify, assess, and mitigate risks
- **Compliance**: Meet regulatory requirements (SOC 2, ISO 27001, HIPAA, etc.)

### What Problem Does This Platform Solve?

| Pain Point | Our Solution |
|------------|--------------|
| Scattered compliance evidence | Centralized Trust Vault |
| Manual audit preparation | Automated evidence collection |
| Poor visibility into compliance status | Real-time dashboard with metrics |
| Complex audit workflows | Streamlined approval workflows |
| Third-party risk blind spots | Vendor risk management |
| Costly external audits | Internal readiness assessments |

---

## User Roles & Permissions

### Demo Login Credentials

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Org Admin** | admin@acme.com | password123 | Full access to all features |
| **Control Owner** | bob@acme.com | password123 | Manage assigned controls |
| **Internal Auditor** | carol@acme.com | password123 | Review and approve evidence |
| **External Auditor** | dave@trustguard.com | password123 | Certification audit access |
| **Viewer** | eve@acme.com | password123 | Read-only dashboard access |

### Role Responsibilities

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Control Owner  │────▶│ Internal Auditor│────▶│ External Auditor│
│  (Submit Evidence)    │  (Review & Approve)   │  (Certify)       │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## Feature Walkthrough

### 1. 📊 Dashboard
**Purpose**: Executive overview of compliance health

**What to Show Clients**:
- Compliance score (donut chart)
- Active audits status
- Pending tasks
- Risk summary
- Quick actions

**Value**: "See your entire compliance posture at a glance"

---

### 2. 🎛️ Controls
**Purpose**: Map regulatory requirements to organizational controls

**Demo Flow**:
1. Navigate to `/controls`
2. Show filter by status (Compliant, Pending, Non-Compliant)
3. Click on a control to see details
4. Show framework mappings (ISO 27001, SOC 2, etc.)
5. Demonstrate evidence attachment

**Value**: "One control can satisfy multiple frameworks - no duplicate work"

---

### 3. 📜 Policies
**Purpose**: Central repository for security policies

**Demo Flow**:
1. Navigate to `/policies`
2. Show policy list with versions
3. Demonstrate policy status tracking
4. Show department assignments

**Value**: "Track policy lifecycle from draft to approval"

---

### 4. ⚠️ Risk Management
**Purpose**: Identify and track organizational risks

**Demo Flow**:
1. Navigate to `/risks`
2. Show risk heat map (likelihood vs impact)
3. Demonstrate risk-to-control mapping
4. Show risk scoring and prioritization

**Value**: "Prioritize what matters - focus on high-impact risks"

---

### 5. 🏪 Vendor Management
**Purpose**: Third-party risk assessment

**Demo Flow**:
1. Navigate to `/vendors`
2. Show vendor list with risk levels
3. Add a new vendor
4. Demonstrate assessment workflow
5. Show data access tracking

**Value**: "Know exactly what data your vendors can access"

---

### 6. 🧪 Automated Tests
**Purpose**: Continuous compliance monitoring

**Demo Flow**:
1. Navigate to `/tests`
2. Show test list with pass/fail status
3. Click "Run All Tests"
4. Show auto-generated evidence from integrations

**Value**: "Compliance monitoring runs 24/7, not just during audits"

---

### 7. 📋 Evidence Tasks
**Purpose**: Track evidence collection assignments

**Demo Flow**:
1. Navigate to `/evidence`
2. Show pending tasks
3. Demonstrate submit → review → approve workflow
4. Show due dates and assignees

**Value**: "Never miss an evidence deadline"

---

### 8. 🔍 Audits
**Purpose**: Manage internal and external audits

**Demo Flow**:
1. Navigate to `/audits/internal`
2. Show internal readiness assessments
3. Navigate to `/audits/external`
4. Show certification audit tracking

**Value**: "Be audit-ready every day, not just before the auditor arrives"

---

### 9. 🔌 Integrations
**Purpose**: Connect to cloud and SaaS tools

**Demo Flow**:
1. Navigate to `/integrations`
2. Show connected integrations (AWS, GitHub, etc.)
3. Show integration library
4. Explain auto-evidence collection

**Value**: "Auto-collect 80% of your evidence from connected tools"

---

### 10. 📁 Trust Vault
**Purpose**: Secure document storage for compliance artifacts

**Demo Flow**:
1. Navigate to `/vault`
2. Show certificates with expiry tracking
3. Show shared documents
4. Demonstrate search and filtering

**Value**: "All compliance documents in one secure location"

---

### 11. 🏆 Trust Center
**Purpose**: Public-facing compliance status page

**Demo Flow**:
1. Navigate to `/trust`
2. Show public-facing certifications
3. Explain how this builds customer trust

**Value**: "Show customers your security commitment without manual work"

---

## Demo Script for Clients

### 5-Minute Quick Demo

```
1. START on Dashboard (30 seconds)
   "Here's your compliance health at a glance - 85% compliant,
   2 active audits, 5 tasks pending"

2. SHOW Controls (60 seconds)
   "This control maps to both SOC 2 and ISO 27001 -
   comply once, satisfy multiple frameworks"

3. SHOW Automated Tests (60 seconds)
   "These tests run automatically against your AWS infrastructure -
   no manual checking required"

4. SHOW Evidence Tasks (45 seconds)
   "Your team gets assigned tasks, they upload evidence,
   auditors review and approve"

5. SHOW Vendor Management (45 seconds)
   "Track which vendors have access to what data -
   critical for supply chain security"

6. END on Trust Vault (30 seconds)
   "All your certificates, policies, and reports in one place -
   never scramble before an audit again"
```

### 15-Minute Detailed Demo

Add to the above:
- Role switching (show different perspectives)
- Control workflow (Draft → Review → Approved)
- Integration setup
- Report generation
- Trust Center customization

---

## Key Value Propositions

### For C-Level Executives
- **Reduce audit costs** by 40% through automation
- **Real-time visibility** into compliance posture
- **Risk quantification** for board reporting

### For Compliance Teams
- **80% less manual work** with automated evidence collection
- **Single source of truth** for all compliance activities
- **Workflow automation** reduces coordination overhead

### For IT/Security Teams
- **Continuous monitoring** vs. point-in-time audits
- **Integration with existing tools** (AWS, Azure, GitHub)
- **Automated test evidence** generation

---

## Common Client Questions

### Q: How long does implementation take?
**A**: Basic setup in 1-2 weeks. Full integration with all your tools typically takes 4-6 weeks.

### Q: Which frameworks do you support?
**A**: SOC 2, ISO 27001, HIPAA, PCI DSS, GDPR, and 20+ more. We also support custom frameworks.

### Q: How does automated evidence collection work?
**A**: We connect to your cloud providers and tools via APIs. Our automated tests run on schedule and capture evidence automatically.

### Q: Is the data secure?
**A**: Yes. We use:
- Encryption at rest and in transit
- Role-based access controls
- Audit logging for all actions
- SOC 2 compliant ourselves

### Q: What makes you different from competitors?
**A**: 
1. **Unified platform** - not stitched together acquisitions
2. **True automation** - not just templates
3. **External auditor collaboration** built-in
4. **Affordable pricing** for startups and mid-market

---

## Running a Demo Session

### Pre-Demo Checklist
- [ ] Seed database with demo data: `npm run db:seed`
- [ ] Start dev server: `npm run dev`
- [ ] Open browser to `http://localhost:3000`
- [ ] Login as `admin@acme.com` / `password123`
- [ ] Clear any error toasts

### Demo Environment
```bash
# Seed fresh demo data
npm run db:seed

# Start the application
npm run dev

# Open browser
open http://localhost:3000
```

### Troubleshooting During Demo
- **Slow loading?** Blame the WiFi, refresh
- **Error toast?** Dismiss and continue
- **Logout needed?** Click profile → Sign Out

---

## Feature Comparison by Competitor

| Feature | Our Platform | Drata | Vanta | Secureframe |
|---------|-------------|-------|-------|-------------|
| Automated Tests | ✅ | ✅ | ✅ | ✅ |
| Vendor Management | ✅ | ⚠️ | ⚠️ | ⚠️ |
| External Auditor Portal | ✅ | ⚠️ | ❌ | ⚠️ |
| Trust Center | ✅ | ✅ | ✅ | ✅ |
| Risk Management | ✅ | ⚠️ | ⚠️ | ⚠️ |
| Policy Management | ✅ | ✅ | ✅ | ✅ |
| Self-hosted Option | ✅ | ❌ | ❌ | ❌ |
| Starting Price | $$ | $$$$ | $$$$ | $$$ |

---

## Appendix: Technical Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  Next.js 16 + React + Tailwind CSS + React Query               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVER ACTIONS                              │
│  CRUD Operations + Business Logic + Validation (Zod)            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATABASE                                  │
│  Prisma ORM + SQLite (dev) / PostgreSQL (prod)                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      INTEGRATIONS                                │
│  AWS + Azure + GitHub + Google Workspace + Okta + ...           │
└─────────────────────────────────────────────────────────────────┘
```

---

*Last Updated: January 2026*
