import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';
export declare class OrganizationsService {
    private prisma;
    private auditService;
    constructor(prisma: PrismaService, auditService: AuditLogService);
    findOne(id: string): Promise<{
        _count: {
            users: number;
            policies: number;
            audits: number;
        };
    } & {
        id: string;
        name: string;
        industry: string | null;
        domain: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getUsers(orgId: string): Promise<{
        email: string;
        fullName: string;
        id: string;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
    }[]>;
    addUser(orgId: string, data: {
        email: string;
        fullName: string;
        role: string;
        passwordHash: string;
    }, actorId: string): Promise<{
        email: string;
        fullName: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        passwordHash: string;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        mfaEnabled: boolean;
        mfaSecret: string | null;
        organizationId: string;
    }>;
}
