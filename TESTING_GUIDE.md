# GRC Platform - User Acceptance Testing (UAT) Guide

This guide outlines the end-to-end testing scenarios to validate the GRC Platform before production deployment.

## 1. Environment Setup
- **URL**: `http://localhost:5180` (or your staging URL)
- **Database**: Ensure database is clean or seeded.
- **Browser**: Chrome or Edge (latest version).

---

## 2. Testing Scenarios

### Scenario A: Organization Setup (Role: Org Admin)
**Objective**: Verify account creation and user management.

1.  **Registration**:
    -   Go to `/register`.
    -   Sign up with a new email (e.g., `admin@company.com`).
    -   **Expected Result**: Redirected to Dashboard. Welcome message appears.
2.  **User Provisioning**:
    -   Go to **Admin > Users & Roles** (`/users`).
    -   Click "Add User".
    -   Create 3 users:
        -   `owner@company.com` (Role: `Control Owner`)
        -   `int-audit@company.com` (Role: `Internal Auditor`)
        -   `ext-audit@firm.com` (Role: `External Auditor`)
    -   **Expected Result**: Users appear in the table.

### Scenario B: Compliance & Evidence (Role: Control Owner)
**Objective**: Verify evidence submission workflow.

1.  **Login**: Logout and login as `owner@company.com`.
2.  **View Controls**:
    -   Navigate to **Compliance > Controls**.
    -   Select "SOC 2" or "ISO 27001" framework.
    -   Find a control (e.g., `AC-1 Access Control`).
    -   Click "Details" to read requirements.
3.  **Upload Evidence**:
    -   Navigate to **Evidence**.
    -   Click "Upload Evidence".
    -   Select a file (PDF/PNG), choose the Control (e.g., `AC-1`), and submit.
    -   **Expected Result**: Evidence appears in table with status `SUBMITTED`.
    -   **Check Dashboard**: Dashboard should show updated "Evidence Uploaded" count.

### Scenario C: Internal Audit (Role: Internal Auditor)
**Objective**: Verify first-line defense review.

1.  **Login**: Logout and login as `int-audit@company.com`.
2.  **Receive Task**:
    -   Go to **Tasks**.
    -   **Expected Result**: A new task "Review Evidence: [Title]" should appear in the "Pending" list (if auto-assignment is enabled, otherwise check Audit page directly).
3.  **Perform Audit**:
    -   Navigate to **Audit > Internal Audits**.
    -   Find the `SUBMITTED` evidence.
    -   Click "Review".
    -   **Action**: Select "Approve" and add comment "Verified valid."
    -   **Expected Result**: Status changes to `INTERNAL_APPROVED`.

### Scenario D: External Audit (Role: External Auditor)
**Objective**: Verify independent assessment.

1.  **Login**: Logout and login as `ext-audit@firm.com`.
2.  **Access Workspace**:
    -   Navigate to **Audit > External Audits**.
    -   **Expected Result**: You see the evidence approved in Scenario C under "Pending Assessment".
3.  **Assess**:
    -   Click "Assess".
    -   **Action**: Mark as "Compliant".
    -   **Expected Result**: Status changes to `EXTERNAL_ACCEPTED`. Moves to "Completed" tab.

### Scenario E: Executive Monitoring (Role: Org Admin)
**Objective**: Verify real-time reporting.

1.  **Login**: Login as `admin@company.com`.
2.  **Dashboard**:
    -   Check "Compliance Score". It should have increased based on the accepted evidence.
    -   Check "Recent Activity" (if implemented) or Reports.
3.  **Read-Only Audit**:
    -   Go to **External Audit**.
    -   **Expected Result**: You see the evidence as `EXTERNAL_ACCEPTED` but *cannot* change it (Read Only view).

---

## 3. Technical Verification
-   **Security**: Try to access `/users` as `Control Owner`. Should see **403 Access Denied**.
-   **Performance**: dashboard loads < 2 seconds.
-   **Mobile**: Check if layout responds correctly on smaller window size.

## 4. Sign-Off
Once all scenarios pass, the application is **Functionally Ready** for deployment.
