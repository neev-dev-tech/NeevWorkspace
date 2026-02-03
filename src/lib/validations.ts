import { z } from 'zod';

// ============================================
// VENDOR SCHEMAS
// ============================================

export const vendorSchema = z.object({
    name: z.string().min(1, 'Vendor name is required').max(100, 'Name too long'),
    category: z.string().min(1, 'Category is required'),
    riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
    dataAccess: z.array(z.string()).optional(),
});

export type VendorFormData = z.infer<typeof vendorSchema>;

// ============================================
// AUDIT SCHEMAS
// ============================================

export const auditSchema = z.object({
    title: z.string().min(1, 'Audit title is required').max(200, 'Title too long'),
    type: z.enum(['INTERNAL_READINESS', 'SURVEILLANCE', 'EXTERNAL_CERTIFICATION']),
    status: z.enum(['PLANNING', 'FIELDWORK', 'REPORTING', 'COMPLETED']).default('PLANNING'),
    executionType: z.enum(['MANUAL', 'AUTOMATED', 'HYBRID']).default('MANUAL'),
    startDate: z.date(),
    endDate: z.date().optional(),
    auditorFirm: z.string().optional(),
});

export type AuditFormData = z.infer<typeof auditSchema>;

// ============================================
// EVIDENCE TASK SCHEMAS
// ============================================

export const evidenceTaskSchema = z.object({
    title: z.string().min(1, 'Task title is required').max(200, 'Title too long'),
    description: z.string().optional(),
    type: z.enum(['MANUAL', 'AUTOMATED']).default('MANUAL'),
    controlId: z.string().optional(),
    assigneeId: z.string().optional(),
    dueDate: z.date().optional(),
});

export type EvidenceTaskFormData = z.infer<typeof evidenceTaskSchema>;

// ============================================
// INTEGRATION SCHEMAS
// ============================================

export const integrationSchema = z.object({
    name: z.string().min(1, 'Integration name is required'),
    provider: z.string().min(1, 'Provider is required'),
    category: z.string().min(1, 'Category is required'),
    config: z.record(z.string(), z.any()).optional(),
});

export type IntegrationFormData = z.infer<typeof integrationSchema>;

// ============================================
// AUTOMATED TEST SCHEMAS
// ============================================

export const automatedTestSchema = z.object({
    name: z.string().min(1, 'Test name is required').max(200, 'Name too long'),
    description: z.string().optional(),
    type: z.enum(['AUTOMATED', 'MANUAL']).default('AUTOMATED'),
    framework: z.string().min(1, 'Framework is required'),
    integrationId: z.string().optional(),
});

export type AutomatedTestFormData = z.infer<typeof automatedTestSchema>;

// ============================================
// VAULT DOCUMENT SCHEMAS
// ============================================

export const vaultDocumentSchema = z.object({
    name: z.string().min(1, 'Document name is required').max(200, 'Name too long'),
    type: z.enum(['certificate', 'policy', 'report', 'evidence']),
    framework: z.string().optional(),
    expiresAt: z.date().optional(),
    isShared: z.boolean().default(false),
});

export type VaultDocumentFormData = z.infer<typeof vaultDocumentSchema>;

// ============================================
// POLICY SCHEMAS
// ============================================

export const policySchema = z.object({
    title: z.string().min(1, 'Policy title is required').max(200, 'Title too long'),
    content: z.string().optional(),
    version: z.string().default('1.0'),
    department: z.string().optional(),
    status: z.enum(['not_uploaded', 'draft', 'approved', 'needs_review', 'published']).default('not_uploaded'),
});

export type PolicyFormData = z.infer<typeof policySchema>;

// ============================================
// CONTROL SCHEMAS
// ============================================

export const controlSchema = z.object({
    controlId: z.string().min(1, 'Control ID is required').max(20, 'ID too long'),
    title: z.string().min(1, 'Control title is required').max(200, 'Title too long'),
    description: z.string().optional(),
    frameworks: z.string().min(1, 'At least one framework is required'),
    ownerId: z.string().optional(),
    status: z.enum(['DRAFT', 'PENDING_EVIDENCE', 'EVIDENCE_SUBMITTED', 'INTERNAL_APPROVED', 'EXTERNAL_ACCEPTED', 'REJECTED']).default('DRAFT'),
});

export type ControlFormData = z.infer<typeof controlSchema>;

// ============================================
// HELPER FUNCTIONS
// ============================================

export function validateForm<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: Record<string, string> } {
    const result = schema.safeParse(data);

    if (result.success) {
        return { success: true, data: result.data };
    }

    const errors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
        const path = issue.path.join('.');
        errors[path] = issue.message;
    });

    return { success: false, errors };
}

export function getFieldError(errors: Record<string, string> | undefined, field: string): string | undefined {
    return errors?.[field];
}
