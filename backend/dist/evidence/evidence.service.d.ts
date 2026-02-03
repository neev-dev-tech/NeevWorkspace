import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { CreateEvidenceDto } from './dto/evidence.dto';
import { TasksService } from '../tasks/tasks.service';
export declare class EvidenceService {
    private prisma;
    private auditLog;
    private tasksService;
    constructor(prisma: PrismaService, auditLog: AuditLogService, tasksService: TasksService);
    create(dto: CreateEvidenceDto, user: any): Promise<{
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    }>;
    findByControl(controlId: string, orgId: string): Promise<({
        uploadedBy: {
            email: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    })[]>;
    findAll(orgId: string): Promise<({
        control: {
            description: string;
            controlCode: string;
            title: string;
            evidenceRequired: string;
        };
        uploadedBy: {
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    })[]>;
    updateStatus(evidenceId: string, status: string, user: any): Promise<{
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    }>;
}
