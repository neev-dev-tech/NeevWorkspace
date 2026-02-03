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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
let ReviewsService = class ReviewsService {
    constructor(prisma, auditLog) {
        this.prisma = prisma;
        this.auditLog = auditLog;
    }
    async createReview(evidenceId, decision, comments, user) {
        if (!['INTERNAL_AUDITOR', 'EXTERNAL_AUDITOR'].includes(user.role)) {
            throw new common_1.ForbiddenException('Only auditors can review evidence');
        }
        if (!comments || comments.trim().length < 10) {
            throw new common_1.BadRequestException('Comment must be at least 10 characters');
        }
        const evidence = await this.prisma.evidence.findUnique({
            where: { id: evidenceId },
        });
        if (!evidence) {
            throw new common_1.BadRequestException('Evidence not found');
        }
        let newEvidenceStatus;
        if (user.role === 'INTERNAL_AUDITOR') {
            if (evidence.status !== 'SUBMITTED') {
                throw new common_1.BadRequestException('Evidence is not in SUBMITTED status');
            }
            newEvidenceStatus = decision === 'APPROVE' ? 'INTERNAL_APPROVED' : 'INTERNAL_REJECTED';
        }
        else {
            if (evidence.status !== 'INTERNAL_APPROVED') {
                throw new common_1.BadRequestException('Evidence must be internally approved first');
            }
            newEvidenceStatus = decision === 'APPROVE' ? 'EXTERNAL_ACCEPTED' : 'NON_COMPLIANT';
        }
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
                data: { status: newEvidenceStatus },
            }),
        ]);
        await this.auditLog.log({
            action: 'EVIDENCE_REVIEWED',
            entity: 'Evidence',
            entityId: evidenceId,
            actorId: user.id,
            metadata: { decision, newStatus: newEvidenceStatus, reviewerRole: user.role },
        });
        return review;
    }
    async getByEvidence(evidenceId) {
        return this.prisma.review.findMany({
            where: { evidenceId },
            include: { reviewer: { select: { fullName: true, role: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_log_service_1.AuditLogService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map