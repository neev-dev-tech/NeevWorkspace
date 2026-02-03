import { AuditsService } from './audits.service';
export declare class AuditsController {
    private auditsService;
    constructor(auditsService: AuditsService);
    findAll(req: any): Promise<({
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
    create(data: any, req: any): Promise<{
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
    updateStatus(id: string, body: {
        status: string;
    }): Promise<{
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
