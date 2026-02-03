/**
 * Core Conceptual Model: Actors and Audit Types
 * Matches requirements from PRODUCT_DEFINITION.md
 * Enhanced with production-ready types
 */

// ============================================
// 1. ACTORS (Roles)
// ============================================

export enum SystemRole {
    PLATFORM_ADMIN = 'PLATFORM_ADMIN',     // Super Admin (System Operator)
    ORG_ADMIN = 'ORG_ADMIN',               // Client: Owns compliance program
    CONTROL_OWNER = 'CONTROL_OWNER',       // Client: Implements controls
    INTERNAL_AUDITOR = 'INTERNAL_AUDITOR', // Auditor: Internal / Readiness
    EXTERNAL_AUDITOR = 'EXTERNAL_AUDITOR', // Auditor: External / Certification
    READ_ONLY_VIEWER = 'READ_ONLY_VIEWER', // Client: Executive / Read-only
}

// ============================================
// 2. AUDIT TYPES & EXECUTION
// ============================================

export enum AuditType {
    INTERNAL_READINESS = 'INTERNAL_READINESS',
    SURVEILLANCE = 'SURVEILLANCE',
    EXTERNAL_CERTIFICATION = 'EXTERNAL_CERTIFICATION',
}

export enum AuditExecutionType {
    MANUAL = 'MANUAL',
    AUTOMATED = 'AUTOMATED',
    HYBRID = 'HYBRID',
}

export enum AuditStatus {
    PLANNING = 'PLANNING',
    FIELDWORK = 'FIELDWORK',
    REPORTING = 'REPORTING',
    COMPLETED = 'COMPLETED',
}

// ============================================
// 3. CONTROL LIFECYCLE
// ============================================

export enum ControlStatus {
    DRAFT = 'DRAFT',
    PENDING_EVIDENCE = 'PENDING_EVIDENCE',
    EVIDENCE_SUBMITTED = 'EVIDENCE_SUBMITTED',
    INTERNAL_REVIEW = 'INTERNAL_REVIEW',
    INTERNAL_APPROVED = 'INTERNAL_APPROVED',
    INTERNAL_REJECTED = 'INTERNAL_REJECTED',
    REJECTED = 'REJECTED',
    EXTERNAL_REVIEW = 'EXTERNAL_REVIEW',
    EXTERNAL_ACCEPTED = 'EXTERNAL_ACCEPTED',
    EXTERNAL_NC_RAISED = 'EXTERNAL_NC_RAISED',
    CLOSED = 'CLOSED',
}

// ============================================
// 4. VENDOR RISK LEVELS
// ============================================

export enum VendorRiskLevel {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL',
}

export enum VendorStatus {
    NOT_ASSESSED = 'NOT_ASSESSED',
    PENDING = 'PENDING',
    ASSESSED = 'ASSESSED',
}

// ============================================
// 5. EVIDENCE & TASKS
// ============================================

export enum EvidenceTaskStatus {
    PENDING = 'PENDING',
    SUBMITTED = 'SUBMITTED',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

export enum EvidenceTaskType {
    MANUAL = 'MANUAL',
    AUTOMATED = 'AUTOMATED',
}

// ============================================
// 6. AUTOMATED TESTS
// ============================================

export enum TestStatus {
    PENDING = 'PENDING',
    RUNNING = 'RUNNING',
    PASSED = 'PASSED',
    FAILED = 'FAILED',
}

export enum TestType {
    AUTOMATED = 'AUTOMATED',
    MANUAL = 'MANUAL',
}

// ============================================
// 7. INTEGRATIONS
// ============================================

export enum IntegrationStatus {
    CONNECTED = 'CONNECTED',
    DISCONNECTED = 'DISCONNECTED',
    ERROR = 'ERROR',
}

export enum IntegrationCategory {
    CLOUD_PROVIDERS = 'Cloud Providers',
    IDENTITY_PROVIDERS = 'Identity Providers',
    VERSION_CONTROL = 'Version Control',
    PROJECT_MANAGEMENT = 'Project Management',
    COMMUNICATION = 'Communication',
}

// ============================================
// 8. VAULT DOCUMENTS
// ============================================

export enum VaultDocumentType {
    CERTIFICATE = 'certificate',
    POLICY = 'policy',
    REPORT = 'report',
    EVIDENCE = 'evidence',
}

// ============================================
// 9. POLICY STATUS
// ============================================

export enum PolicyStatus {
    NOT_UPLOADED = 'not_uploaded',
    DRAFT = 'draft',
    APPROVED = 'approved',
    NEEDS_REVIEW = 'needs_review',
    PUBLISHED = 'published',
}

// ============================================
// ENTITY INTERFACES
// ============================================

export interface User {
    id: string;
    email: string;
    fullName: string;
    role: SystemRole;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface BusinessUnit {
    id: string;
    name: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Organization {
    id: string;
    name: string;
    type: 'CLIENT' | 'AUDIT_FIRM';
    domain?: string;
    businessUnits?: BusinessUnit[];
}

export interface Audit {
    id: string;
    title: string;
    type: AuditType;
    status: AuditStatus;
    executionType: AuditExecutionType;
    auditorFirm?: string;
    organizationId: string;
    startDate: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface Control {
    id: string;
    controlId: string;
    title: string;
    description: string;
    frameworks: string;
    status: ControlStatus;
    ownerId?: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Vendor {
    id: string;
    name: string;
    category: string;
    riskLevel: VendorRiskLevel;
    status: VendorStatus;
    dataAccess?: string;
    lastAssessedAt?: Date;
    nextReviewAt?: Date;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface EvidenceTask {
    id: string;
    title: string;
    description?: string;
    type: EvidenceTaskType;
    status: EvidenceTaskStatus;
    dueDate?: Date;
    completedAt?: Date;
    controlId?: string;
    assigneeId?: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Integration {
    id: string;
    name: string;
    provider: string;
    category: string;
    status: IntegrationStatus;
    config?: string;
    lastSyncAt?: Date;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface AutomatedTest {
    id: string;
    name: string;
    description?: string;
    type: TestType;
    framework: string;
    status: TestStatus;
    lastRunAt?: Date;
    nextRunAt?: Date;
    integrationId?: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface VaultDocument {
    id: string;
    name: string;
    type: VaultDocumentType;
    framework?: string;
    fileUrl: string;
    fileName: string;
    fileSize: number;
    mimeType?: string;
    expiresAt?: Date;
    isShared: boolean;
    uploadedById: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Policy {
    id: string;
    title: string;
    content: string;
    version: string;
    status?: PolicyStatus;
    department?: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Finding {
    id: string;
    auditId: string;
    controlId: string;
    organizationId: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    status: 'OPEN' | 'REMEDIATED';
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Exception {
    id: string;
    controlId: string;
    assetId?: string;
    organizationId: string;
    reason: string;
    approvedBy?: string;
    expiryDate?: Date;
    status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
    createdAt: Date;
    updatedAt: Date;
}

export interface ControlStatusDetail {
    id: string;
    controlId: string;
    assetId: string;
    status: 'PASS' | 'FAIL' | 'PARTIAL';
    score?: number;
    lastEvaluated: Date;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface StatsResponse {
    [key: string]: number;
}
