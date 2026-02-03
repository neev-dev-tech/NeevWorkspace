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
exports.PoliciesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
let PoliciesService = class PoliciesService {
    constructor(prisma, auditLog) {
        this.prisma = prisma;
        this.auditLog = auditLog;
    }
    async findAll(orgId, type) {
        return this.prisma.policy.findMany({
            where: {
                organizationId: orgId,
                ...(type ? { type: type } : {}),
            },
            include: { uploadedBy: { select: { fullName: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async create(data, user) {
        const policy = await this.prisma.policy.create({
            data: {
                title: data.title,
                version: data.version,
                type: data.type,
                fileUrl: data.fileUrl,
                fileHash: data.fileHash,
                organizationId: user.organizationId,
                uploadedById: user.id,
            },
        });
        await this.auditLog.log({
            action: 'POLICY_CREATED',
            entity: 'Policy',
            entityId: policy.id,
            actorId: user.id,
            metadata: { title: data.title, type: data.type },
        });
        return policy;
    }
};
exports.PoliciesService = PoliciesService;
exports.PoliciesService = PoliciesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_log_service_1.AuditLogService])
], PoliciesService);
//# sourceMappingURL=policies.service.js.map