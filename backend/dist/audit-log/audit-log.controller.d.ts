import { AuditLogService } from './audit-log.service';
export declare class AuditLogController {
    private auditService;
    constructor(auditService: AuditLogService);
    getLogs(req: any): Promise<{
        id: string;
        action: string;
        entity: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        ipAddress: string | null;
        userAgent: string | null;
        timestamp: Date;
        actorId: string;
    }[]>;
}
