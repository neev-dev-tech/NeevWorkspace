import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';

@Injectable()
export class ReviewsService {
    constructor(
        private prisma: PrismaService,
        private auditLog: AuditLogService,
    ) { }

    async createReview(evidenceId: string, decision: 'APPROVE' | 'REJECT', comments: string, user: any) {
        // Only auditors can review
        if (!['INTERNAL_AUDITOR', 'EXTERNAL_AUDITOR'].includes(user.role)) {
            throw new ForbiddenException('Only auditors can review evidence');
        }

        // Comment is mandatory
        if (!comments || comments.trim().length < 10) {
            throw new BadRequestException('Comment must be at least 10 characters');
        }

        const evidence = await this.prisma.evidence.findUnique({
            where: { id: evidenceId },
        });

        if (!evidence) {
            throw new BadRequestException('Evidence not found');
        }

        // Internal auditor workflow
        let newEvidenceStatus: string;
        if (user.role === 'INTERNAL_AUDITOR') {
            if (evidence.status !== 'SUBMITTED') {
                throw new BadRequestException('Evidence is not in SUBMITTED status');
            }
            newEvidenceStatus = decision === 'APPROVE' ? 'INTERNAL_APPROVED' : 'INTERNAL_REJECTED';
        } else {
            // External auditor
            if (evidence.status !== 'INTERNAL_APPROVED') {
                throw new BadRequestException('Evidence must be internally approved first');
            }
            newEvidenceStatus = decision === 'APPROVE' ? 'EXTERNAL_ACCEPTED' : 'NON_COMPLIANT';
        }

        // Transaction: create review + update evidence status
        const [review] = await this.prisma.$transaction([
            this.prisma.review.create({
                data: {
                    evidenceId,
                    reviewerId: user.id,
                    decision,
                    comments,
                },
            }),
            this.prisma.evidence.update({
                where: { id: evidenceId },
                data: { status: newEvidenceStatus as any },
            }),
        ]);

        // Audit log
        await this.auditLog.log({
            action: 'EVIDENCE_REVIEWED',
            entity: 'Evidence',
            entityId: evidenceId,
            actorId: user.id,
            metadata: { decision, newStatus: newEvidenceStatus, reviewerRole: user.role },
        });

        return review;
    }

    async getByEvidence(evidenceId: string) {
        return this.prisma.review.findMany({
            where: { evidenceId },
            include: { reviewer: { select: { fullName: true, role: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
}
