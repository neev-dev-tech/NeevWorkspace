# 🧪 Manual QA Testing Guide: TrustLock GRC Platform

This comprehensive guide audits the functional integrity of the TrustLock GRC platform. It covers happy paths, edge cases, and role-based security checks.

## 📋 Pre-requisites
1.  **Environment**: Ensure the app is running locally (`npm run dev`) at `http://localhost:3000`.
2.  **Database**: Reset to a clean state if needed (`npm run db:seed`).
3.  **Accounts**:
    *   **Admin/CISO**: `admin@acme.com` (Password: `password123`) - Full access.
    *   **Auditor**: `auditor@acme.com` (Password: `password123`) - Read-only/Reviewer access.
    *   **Staff**: `staff@acme.com` - Limited access (Task completion).

---

## 1. 🔐 Authentication & Security

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **AUTH-01** | User Login (Success) | 1. Go to `/login`.<br>2. Enter valid Admin credentials.<br>3. Click "Sign In". | Redirected to `/dashboard`. "Welcome" toast appears. |
| **AUTH-02** | User Login (Failure) | 1. Enter `admin@acme.com` / `wrongpassword`. | Error message: "Invalid credentials". |
| **AUTH-03** | Protected Route Access | 1. Logout.<br>2. Try to access `/dashboard` directly via URL. | Redirected back to `/login`. |
| **AUTH-04** | Logout Functionality | 1. Click User Avatar in sidebar.<br>2. Click "Sign Out". | Redirected to `/login`. Session cookies cleared. |

---

## 2. 📊 Dashboard & Global Actions

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **DASH-01** | Metric Accuracy | 1. Check "Compliance Score".<br>2. Check "Active Audits" count. | Numbers match the data in database/seed. |
| **DASH-02** | Audit Pack Export | 1. Click "Download Audit Pack" (Header).<br>2. Wait for process. | Success toast appears. A `.zip` file is downloaded containing CSVs for Policies, Controls, Risks. |
| **DASH-03** | Navigation | 1. Click all sidebar links (Compliance, Risk, etc.). | Each link navigates to the correct page without crashing. |

---

## 3. 📜 Policy Management (RBAC & Versioning)

*Key Feature: Segregation of Duties (SoD)*

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **POL-01** | Create Policy (Draft) | 1. Go to **Policies** -> "New Policy".<br>2. Fill Title ("AI Safety"), Content, Version (1.0).<br>3. Save. | Policy appears in list with status `DRAFT`. |
| **POL-02** | Creator vs Approver Check | 1. Login as the **Creator** of policy above.<br>2. Open policy details.<br>3. Look for "Approve" button. | "Approve" button should be **Disabled** or hidden. Tooltip "Cannot approve own policy". |
| **POL-03** | Approve Policy | 1. Login as **Different User** (e.g. Auditor).<br>2. Open policy.<br>3. Click "Approve". | Status changes to `APPROVED`. `approvedBy` field updates. |
| **POL-04** | Version History | 1. Edit an Approved policy.<br>2. Save as new version (1.1). | Previous version (1.0) is archived. New version (1.1) is now active/draft. |

---

## 4. 🛡️ Controls & Frameworks

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **CTL-01** | View Mapping | 1. Go to **Controls**.<br>2. Select a control (e.g., "Access Control"). | Verify it shows mapping icons for both "SOC 2" and "ISO 27001" (if applicable). |
| **CTL-02** | Filter Controls | 1. Use filter dropdown to select "Failing" controls. | List updates to show only controls with status `Failed` or `At Risk`. |

---

## 5. ✅ Evidence Tasks

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **EVD-01** | Assign Task | 1. Go to **Evidence** page.<br>2. Click "New Task".<br>3. Select Control, Assignee, Due Date. | Task created. Assignee receives notification (if configured). |
| **EVD-02** | Upload Evidence | 1. Login as Assignee.<br>2. Open task.<br>3. Upload a file (PDF/PNG).<br>4. Click "Mark Complete". | File counts as uploaded. Task status moves to `REVIEW_PENDING`. |

---

## 6. 🤖 Automated Tests

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **AUTO-01** | Run Single Test | 1. Go to **Tests** page.<br>2. Click "Run" on specific row. | Status changes to "Running..." -> "Passed/Failed". Last Run time updates. |
| **AUTO-02** | Run All Tests | 1. Click "Run All Tests" in header. | All automated test rows trigger sequentially/parallel. |
| **AUTO-03** | Filtering | 1. Click "Failed" filter. | Only tests with `failed` status are shown. |

---

## 7. ⚖️ Review & Risk Management

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **RSK-01** | Add Vendor | 1. Go to **Risk** -> **Vendors**.<br>2. Add "AWS" as Critical Vendor. | Vendor saved. Risk score calculated based on inputs. |
| **RSK-02** | Register Risk | 1. Go to **Risk Management**.<br>2. Add new Risk (Impact: High, Probability: Low). | Risk appears in Heatmap/list. |

---

## 8. 🇮🇳 Privacy (DPDP) Module

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **DPDP-01** | Log Consent | 1. Go to **Privacy (DPDP)** -> **Consent Log**.<br>2. Click "+ Record Consent".<br>3. Fill details (User `Jane Doe`, Purp `Marketing`). | Record added to table. Status `GRANTED`. |
| **DPDP-02** | Create ROPA | 1. Go to **ROPA** tab.<br>2. Click "+ Add Activity".<br>3. Enter "Payroll", "HR Data", "Legal Obligation". | Activity listed in ROPA register. |
| **DPDP-03** | Log DSR Request | 1. Go to **DSR Requests** tab.<br>2. Click "+ New Request".<br>3. Select "Erasure Request" for user `John Doe`. | Request added with ID `DSR-YYYY-XXX` and status `OPEN`. |
| **DPDP-04** | DSR Status Lifecycle | 1. (Backend check) Update DSR status. | UI reflects change from `OPEN` to `RESOLVED`. |

---

## 9. 📱 Edge Cases & Validation

| ID | Test Case | Steps | Expected Result |
| :--- | :--- | :--- | :--- |
| **EDGE-01** | Empty States | 1. Go to a module with no data (e.g., wipe DB). | Should show "No items found" / "Create your first..." placeholder, not white screen/crash. |
| **EDGE-02** | Long Input Text | 1. Enter 500 chars into "Policy Title". | Application should handle gracefully (truncate or wrap), not break layout. |
| **EDGE-03** | Simultaneous Actions | 1. Open same policy in two tabs.<br>2. Edit in both. | Last save wins (simple concurrency) - ensure no database lock crash. |

