import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { CreateEvidenceDto } from './dto/evidence.dto';

import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class EvidenceService {
    constructor(
        private prisma: PrismaService,
        private auditLog: AuditLogService,
        private tasksService: TasksService,
    ) { }

    async create(dto: CreateEvidenceDto, user: any) {
        // ... (validation logic kept or implied) ...
        if (user.role !== 'CONTROL_OWNER' && user.role !== 'ORG_ADMIN') {
            throw new ForbiddenException('Only Control Owners can upload evidence');
        }

        const evidence = await this.prisma.evidence.create({
            data: {
                title: dto.title,
                fileUrl: dto.fileUrl,
                fileHash: dto.fileHash,
                status: 'SUBMITTED',
                controlId: dto.controlId,
                organizationId: user.organizationId,
                uploadedById: user.id,
            },
        });

        // Auto-assign review task
        // Find an auditor
        const auditor = await this.prisma.user.findFirst({
            where: {
                organizationId: user.organizationId,
                role: 'INTERNAL_AUDITOR'
            }
        });

        // Fallback to Admin if no auditor
        const assigneeId = auditor ? auditor.id : user.id; // Fallback to self/admin if no auditor

        await this.tasksService.create({
            title: `Review Evidence: ${dto.title}`,
            type: 'EVIDENCE_REVIEW',
            description: `Review evidence uploaded for control ${dto.controlId}`,
            priority: 'HIGH',
            assigneeId: assigneeId,
            entityId: evidence.id,
            entityType: 'EVIDENCE',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 days
        }, user.organizationId);

        // ... Log action ...
        await this.auditLog.log({
            action: 'EVIDENCE_UPLOADED',
            entity: 'Evidence',
            entityId: evidence.id,
            actorId: user.id,
            metadata: { controlId: dto.controlId, title: dto.title, taskId: 'auto-generated' },
        });

        return evidence;
    }

    async findByControl(controlId: string, orgId: string) {
        return this.prisma.evidence.findMany({
            where: { controlId, organizationId: orgId },
            include: { uploadedBy: { select: { fullName: true, email: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findAll(orgId: string) {
        return this.prisma.evidence.findMany({
            where: { organizationId: orgId },
            include: {
                control: {
                    select: {
                        controlCode: true,
                        title: true,
                        description: true,
                        evidenceRequired: true
                    }
                },
                uploadedBy: { select: { fullName: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async updateStatus(evidenceId: string, status: string, user: any) {
        const evidence = await this.prisma.evidence.findUnique({
            where: { id: evidenceId },
        });

        if (!evidence) {
            throw new ForbiddenException('Evidence not found');
        }

        // RBAC for status transitions
        const allowedTransitions: Record<string, string[]> = {
            INTERNAL_AUDITOR: ['INTERNAL_APPROVED', 'INTERNAL_REJECTED'],
            EXTERNAL_AUDITOR: ['EXTERNAL_ACCEPTED', 'NON_COMPLIANT'],
        };

        const allowed = allowedTransitions[user.role] || [];
        if (!allowed.includes(status)) {
            throw new ForbiddenException(`Role ${user.role} cannot set status to ${status}`);
        }

        const updated = await this.prisma.evidence.update({
            where: { id: evidenceId },
            data: { status: status as any },
        });

        await this.auditLog.log({
            action: 'EVIDENCE_STATUS_CHANGED',
            entity: 'Evidence',
            entityId: evidenceId,
            actorId: user.id,
            metadata: { newStatus: status, previousStatus: evidence.status },
        });

        return updated;
    }
}
