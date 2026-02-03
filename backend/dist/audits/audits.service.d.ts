import { PrismaService } from '../prisma/prisma.service';
export declare class AuditsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(orgId: string): Promise<({
        framework: {
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        title: string;
        frameworkId: string;
        status: import(".prisma/client").$Enums.AuditStatus;
        type: import(".prisma/client").$Enums.AuditType;
        startDate: Date;
        endDate: Date | null;
    })[]>;
    create(data: any, orgId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        title: string;
        frameworkId: string;
        status: import(".prisma/client").$Enums.AuditStatus;
        type: import(".prisma/client").$Enums.AuditType;
        startDate: Date;
        endDate: Date | null;
    }>;
    updateStatus(id: string, status: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        title: string;
        frameworkId: string;
        status: import(".prisma/client").$Enums.AuditStatus;
        type: import(".prisma/client").$Enums.AuditType;
        startDate: Date;
        endDate: Date | null;
    }>;
}
