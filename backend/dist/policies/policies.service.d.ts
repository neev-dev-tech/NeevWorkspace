import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';
export declare class PoliciesService {
    private prisma;
    private auditLog;
    constructor(prisma: PrismaService, auditLog: AuditLogService);
    findAll(orgId: string, type?: string): Promise<({
        uploadedBy: {
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        version: string;
        title: string;
        fileUrl: string;
        fileHash: string | null;
        uploadedById: string;
        type: import(".prisma/client").$Enums.PolicyType;
    })[]>;
    create(data: any, user: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        version: string;
        title: string;
        fileUrl: string;
        fileHash: string | null;
        uploadedById: string;
        type: import(".prisma/client").$Enums.PolicyType;
    }>;
}
