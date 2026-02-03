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
exports.OrganizationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
let OrganizationsService = class OrganizationsService {
    constructor(prisma, auditService) {
        this.prisma = prisma;
        this.auditService = auditService;
    }
    async findOne(id) {
        return this.prisma.organization.findUnique({
            where: { id },
            include: {
                _count: { select: { users: true, policies: true, audits: true } },
            },
        });
    }
    async getUsers(orgId) {
        return this.prisma.user.findMany({
            where: { organizationId: orgId },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }
    async addUser(orgId, data, actorId) {
        const newUser = await this.prisma.user.create({
            data: {
                ...data,
                organizationId: orgId,
                role: data.role,
            },
        });
        await this.auditService.log({
            action: 'USER_CREATE',
            entity: 'User',
            entityId: newUser.id,
            actorId: actorId,
            metadata: { role: data.role, email: data.email }
        });
        return newUser;
    }
};
exports.OrganizationsService = OrganizationsService;
exports.OrganizationsService = OrganizationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_log_service_1.AuditLogService])
], OrganizationsService);
//# sourceMappingURL=organizations.service.js.map