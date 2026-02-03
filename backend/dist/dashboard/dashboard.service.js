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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getMetrics(userId, orgId, role) {
        const totalControls = await this.prisma.control.count();
        const evidenceCount = await this.prisma.evidence.count({ where: { organizationId: orgId } });
        const risks = await this.prisma.risk.groupBy({
            by: ['level'],
            where: { organizationId: orgId },
            _count: { level: true },
        });
        const pendingTasks = await this.prisma.task.count({
            where: { assigneeId: userId, status: 'PENDING' },
        });
        const criticalRisks = await this.prisma.risk.count({
            where: { organizationId: orgId, level: 'CRITICAL' },
        });
        return {
            complianceScore: Math.min(100, Math.round((evidenceCount / (totalControls || 1)) * 100)),
            totalRisks: risks.reduce((acc, curr) => acc + curr._count.level, 0),
            criticalRisks,
            pendingTasks,
            riskBreakdown: risks,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map