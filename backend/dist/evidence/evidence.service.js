"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvidenceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
const tasks_service_1 = require("../tasks/tasks.service");
let EvidenceService = class EvidenceService {
    constructor(prisma, auditLog, tasksService) {
        this.prisma = prisma;
        this.auditLog = auditLog;
        this.tasksService = tasksService;
    }
    async create(dto, user) {
        if (user.role !== 'CONTROL_OWNER' && user.role !== 'ORG_ADMIN') {
            throw new common_1.ForbiddenException('Only Control Owners can upload evidence');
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
        const auditor = await this.prisma.user.findFirst({
            where: {
                organizationId: user.organizationId,
                role: 'INTERNAL_AUDITOR'
            }
        });
        const assigneeId = auditor ? auditor.id : user.id;
        await this.tasksService.create({
            title: `Review Evidence: ${dto.title}`,
            type: 'EVIDENCE_REVIEW',
            description: `Review evidence uploaded for control ${dto.controlId}`,
            priority: 'HIGH',
            assigneeId: assigneeId,
            entityId: evidence.id,
            entityType: 'EVIDENCE',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        }, user.organizationId);
        await this.auditLog.log({
            action: 'EVIDENCE_UPLOADED',
            entity: 'Evidence',
            entityId: evidence.id,
            actorId: user.id,
            metadata: { controlId: dto.controlId, title: dto.title, taskId: 'auto-generated' },
        });
        return evidence;
    }
    async findByControl(controlId, orgId) {
        return this.prisma.evidence.findMany({
            where: { controlId, organizationId: orgId },
            include: { uploadedBy: { select: { fullName: true, email: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findAll(orgId) {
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
    async updateStatus(evidenceId, status, user) {
        const evidence = await this.prisma.evidence.findUnique({
            where: { id: evidenceId },
        });
        if (!evidence) {
            throw new common_1.ForbiddenException('Evidence not found');
        }
        const allowedTransitions = {
            INTERNAL_AUDITOR: ['INTERNAL_APPROVED', 'INTERNAL_REJECTED'],
            EXTERNAL_AUDITOR: ['EXTERNAL_ACCEPTED', 'NON_COMPLIANT'],
        };
        const allowed = allowedTransitions[user.role] || [];
        if (!allowed.includes(status)) {
            throw new common_1.ForbiddenException(`Role ${user.role} cannot set status to ${status}`);
        }
        const updated = await this.prisma.evidence.update({
            where: { id: evidenceId },
            data: { status: status },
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
};
exports.EvidenceService = EvidenceService;
exports.EvidenceService = EvidenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_log_service_1.AuditLogService,
        tasks_service_1.TasksService])
], EvidenceService);
//# sourceMappingURL=evidence.service.js.map