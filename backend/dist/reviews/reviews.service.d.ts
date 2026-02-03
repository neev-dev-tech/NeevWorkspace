import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';
export declare class ReviewsService {
    private prisma;
    private auditLog;
    constructor(prisma: PrismaService, auditLog: AuditLogService);
    createReview(evidenceId: string, decision: 'APPROVE' | 'REJECT', comments: string, user: any): Promise<{
        id: string;
        createdAt: Date;
        decision: import(".prisma/client").$Enums.ReviewDecision;
        comments: string;
        evidenceId: string;
        reviewerId: string;
    }>;
    getByEvidence(evidenceId: string): Promise<({
        reviewer: {
            fullName: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
    } & {
        id: string;
        createdAt: Date;
        decision: import(".prisma/client").$Enums.ReviewDecision;
        comments: string;
        evidenceId: string;
        reviewerId: string;
    })[]>;
}
