# Information Security Policy (GRC Platform)

**Effective Date:** 2026-01-06
**Owner:** CISO (Designated)
**Status:** Approved

---

## 1. Purpose
This policy establishes the directive for protecting the confidentiality, integrity, and availability of the GRC Platform and customer data.

## 2. Scope
Applies to all systems, employees, and third parties accessing the GRC production environment.

## 3. Core Directives

### 3.1 Access Control
*   Access is granted on a **Need-to-Know** basis.
*   **MFA** is mandatory for all administrative and auditor access.
*   Access rights are reviewed quarterly.

### 3.2 Data Protection
*   Customer data is isolated logically by `OrganizationID`.
*   All data in transit must be encrypted via TLS 1.2+.
*   Evidence files must be hashed (SHA-256) upon upload to ensure integrity.

### 3.3 Evidence Immutability
*   Evidence records are **write-once, read-many**.
*   No mechanism shall exist to overwrite or delete evidence once submitted to an audit.

### 3.4 Audit Logging
*   All critical actions (Login, Upload, Review) must be logged invulnerable to tampering.
*   Logs are retained for a minimum of 1 year.

## 4. Operational Security

### 4.1 Incident Response
*   All security incidents must be reported to `security@grc-platform.com` within 2 hours.
*   Incident Response Plan (IRP-001) will be activated for any confirmed breach.

### 4.2 Change Management
*   Direct changes to production are prohibited.
*   All code changes require peer review and CI/CD pipeline validation.

## 5. Violations
Violation of this policy may result in disciplinary action, up to and including termination.

---
*Approved by Governance Committee*
