# Product Strategy & Gap Analysis: GRC Platform

**Role**: Product Manager
**Date**: 2026-01-06
**Status**: DRAFT

---

## 1. Executive Summary
The current "GRC Platform" is a functional **Compliance Management System** with strong foundational features (Auth, RBAC, Control Library, Evidence Vault). However, compared to market leaders (Vanta, Drata, OneTrust), it lacks critical proactive features like **Risk Management** and **Automated Monitoring**.

To move from a "Compliance Checkbox Tool" to a true "Governance Platform", we must integrate Risk and Automation.

## 2. Competitive Landscape (Market Gaps)

| Feature Category | Industry Standard (Drata, Vanta) | Our Current Platform | Gap Severity |
|------------------|-----------------------------------|----------------------|--------------|
| **Compliance** | Automated Evidence Collection (AWS, GitHub) | Manual Evidence Upload | 🔴 CRITICAL |
| **Risk** | Risk Register, Heatmaps, Treatment Plans | **Missing** | 🔴 CRITICAL |
| **Vendor Risk** | 3rd Party Vendor Assessment Portal | Missing | 🟡 High |
| **Policies** | AI-Generated Policy Templates | Manual PDF Upload | 🟡 Medium |
| **Collaboration**| Slack Integration, Task Assignment | Basic Comments | 🟡 Medium |
| **Trust Center** | Public-facing "Security Status" page | Missing | 🔵 Low (nice to have)|

## 3. Product Analysis: Current State

### Strengths
1.  **Architecture**: Production-ready NestJS/React stack with proper RBAC is better than many MVP no-code tools.
2.  **Multi-Framework Support**: Recent update to support ISO 27001, SOC 2, HIPAA, GDPR, PCI DSS is a strong selling point.
3.  **Audit Workflow**: The 3-stage workflow (Owner -> Internal -> External) is robust and compliant.

### Weaknesses (The "Gaps")
1.  **Reactive Only**: The platform tracks what *happened* (evidence), not what *might happen* (risks).
2.  **Manual Labor**: Requires heavy user input for evidence.
3.  **Siloed Data**: Risks are not linked to Controls. Policies are standalone files.

## 4. Product Roadmap

### Phase 1: The "Risk" Bridge (Immediate)
*Goal: Connect Compliance to Business Risk.*
1.  **Risk Register**: CRUD for risks (Threat, Vulnerability, Impact, Likelihood).
2.  **Risk Heatmap**: Visual 5x5 matrix to prioritize top risks.
3.  **Control Mapping**: Link Risks to Controls (e.g., "Risk of Data Breach" mitigated by "A.12.3.1 Backup").

### Phase 2: Automation (Next Quarter)
*Goal: Reduce manual effort.*
1.  **Integrations Framework**: Connect to Cloud (AWS/Azure) to auto-fail controls.
2.  **Policy Generator**: Use LLM to draft policies based on selected frameworks.

### Phase 3: Vendor & Trust (Future)
1.  **Vendor Portal**: Send questionnaires to vendors.
2.  **Trust Center**: Public URL showing "We are SOC 2 Compliant".

---

## 5. Implementation Plan: Phase 1 (Risk Management)

**Feature**: Risk Management Module
**User Story**: As a CISO, I want to identify and score risks so I can focus my resources on the most critical threats.

**Requirements**:
1.  **Data Model**: Risk Entity (Title, Description, Category, Inherent Risk Score, Residual Risk Score, Owner).
2.  **Calculation**: `Score = Impact * Likelihood`.
3.  **UI**:
    *   List view with traffic light status (High/Med/Low).
    *   Visual Heatmap (Matrix).
    *   Link to existing Controls.

**Action Item**: We will build this **Risk Management Module** immediately to close the most critical functionality gap.
