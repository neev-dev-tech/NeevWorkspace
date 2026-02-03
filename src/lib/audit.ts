import { prisma } from '@/lib/db';

export type AuditAction =
    | 'USER_LOGIN'
    | 'USER_REGISTER' // Added just in case
    | 'POLICY_CREATED'
    | 'POLICY_UPDATED'
    | 'POLICY_DELETED'
    | 'POLICY_APPROVED' // Important for SoD check
    | 'POLICY_ACKNOWLEDGED'
    | 'EVIDENCE_INGESTED'
    | 'EVIDENCE_TASK_CREATED'
    | 'EVIDENCE_SUBMITTED'
    | 'CONTROL_UPDATED'
    | 'RISK_UPDATED';

export type EntityType =
    | 'USER'
    | 'POLICY'
    | 'EVIDENCE'
    | 'CONTROL'
    | 'RISK'
    | 'ORGANIZATION';

interface AuditLogParams {
    action: AuditAction;
    entityType: EntityType;
    entityId: string;
    userId: string;
    userEmail: string;
    organizationId: string;
    metadata?: Record<string, unknown>;
}

export class AuditService {
    static async log(params: AuditLogParams) {
        try {
            await prisma.auditLog.create({
                data: {
                    action: params.action,
                    entityType: params.entityType,
                    entityId: params.entityId,
                    userId: params.userId,
                    userEmail: params.userEmail,
                    organizationId: params.organizationId,
                    metadata: params.metadata ? JSON.stringify(params.metadata) : null,
                }
            });
        } catch (error) {
            // Audit logging should essentially be "fire and forget" or 
            // should not block main flow, but we should log failures.
            console.error('Failed to write audit log:', error);
        }
    }
}
