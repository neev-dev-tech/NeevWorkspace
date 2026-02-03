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
exports.RisksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let RisksService = class RisksService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getHeatmapData(organizationId) {
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            select: {
                id: true,
                title: true,
                impact: true,
                likelihood: true,
                score: true,
                level: true,
            },
        });
        const matrix = Array(5)
            .fill(null)
            .map(() => Array(5).fill(null));
        risks.forEach((risk) => {
            const x = risk.likelihood - 1;
            const y = risk.impact - 1;
            if (!matrix[y][x])
                matrix[y][x] = [];
            matrix[y][x].push({
                id: risk.id,
                title: risk.title,
            });
        });
        const heatmap = [];
        for (let impact = 1; impact <= 5; impact++) {
            for (let likelihood = 1; likelihood <= 5; likelihood++) {
                const score = impact * likelihood;
                let color = 'green';
                if (score >= 18)
                    color = 'critical';
                else if (score >= 12)
                    color = 'red';
                else if (score >= 6)
                    color = 'yellow';
                heatmap.push({
                    impact,
                    likelihood,
                    score,
                    color,
                    risks: matrix[impact - 1][likelihood - 1] || [],
                });
            }
        }
        return {
            heatmap,
            totalRisks: risks.length,
            criticalCount: risks.filter((r) => r.level === 'CRITICAL').length,
            highCount: risks.filter((r) => r.level === 'HIGH').length,
            mediumCount: risks.filter((r) => r.level === 'MEDIUM').length,
            lowCount: risks.filter((r) => r.level === 'LOW').length,
        };
    }
    async getRiskSummary(organizationId) {
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            select: { level: true, score: true },
        });
        const avgScore = risks.length > 0
            ? Math.round(risks.reduce((sum, r) => sum + r.score, 0) / risks.length)
            : 0;
        return {
            total: risks.length,
            critical: risks.filter((r) => r.level === 'CRITICAL').length,
            high: risks.filter((r) => r.level === 'HIGH').length,
            medium: risks.filter((r) => r.level === 'MEDIUM').length,
            low: risks.filter((r) => r.level === 'LOW').length,
            averageScore: avgScore,
        };
    }
    async getRisks(organizationId, filters) {
        const where = { organizationId };
        if (filters?.category)
            where.category = filters.category;
        if (filters?.level)
            where.level = filters.level;
        return this.prisma.risk.findMany({
            where,
            include: {
                owner: { select: { id: true, fullName: true, email: true } },
                mitigatingControls: {
                    include: { control: { select: { id: true, controlCode: true, title: true } } }
                },
            },
            orderBy: { score: 'desc' },
        });
    }
    async getRisk(id) {
        const risk = await this.prisma.risk.findUnique({
            where: { id },
            include: {
                owner: true,
                organization: { select: { id: true, name: true } },
                mitigatingControls: {
                    include: { control: true }
                },
            },
        });
        if (!risk)
            throw new common_1.NotFoundException('Risk not found');
        return risk;
    }
    async createRisk(dto, organizationId) {
        const score = dto.impact * dto.likelihood;
        const level = this.calculateLevel(score);
        return this.prisma.risk.create({
            data: {
                title: dto.title,
                description: dto.description,
                category: dto.category,
                impact: dto.impact,
                likelihood: dto.likelihood,
                score,
                level,
                ownerId: dto.ownerId,
                organizationId,
            },
            include: { owner: true },
        });
    }
    async updateRisk(id, dto, organizationId) {
        const risk = await this.prisma.risk.findFirst({
            where: { id, organizationId },
        });
        if (!risk)
            throw new common_1.NotFoundException('Risk not found');
        const impact = dto.impact ?? risk.impact;
        const likelihood = dto.likelihood ?? risk.likelihood;
        const score = impact * likelihood;
        const level = this.calculateLevel(score);
        const residualImpact = dto.residualImpact ?? risk.residualImpact;
        const residualLikelihood = dto.residualLikelihood ?? risk.residualLikelihood;
        const residualScore = residualImpact && residualLikelihood
            ? residualImpact * residualLikelihood
            : null;
        return this.prisma.risk.update({
            where: { id },
            data: {
                title: dto.title ?? risk.title,
                description: dto.description ?? risk.description,
                category: dto.category ?? risk.category,
                impact,
                likelihood,
                score,
                level,
                treatmentType: dto.treatmentType ?? risk.treatmentType,
                treatmentStatus: dto.treatmentStatus ?? risk.treatmentStatus,
                mitigationPlan: dto.mitigationPlan ?? risk.mitigationPlan,
                residualImpact,
                residualLikelihood,
                residualScore,
            },
        });
    }
    async deleteRisk(id, organizationId) {
        const risk = await this.prisma.risk.findFirst({
            where: { id, organizationId },
        });
        if (!risk)
            throw new common_1.NotFoundException('Risk not found');
        return this.prisma.risk.delete({
            where: { id },
        });
    }
    async linkControl(riskId, controlId, organizationId) {
        const risk = await this.prisma.risk.findFirst({
            where: { id: riskId, organizationId },
        });
        if (!risk)
            throw new common_1.NotFoundException('Risk not found');
        const control = await this.prisma.control.findUnique({
            where: { id: controlId },
        });
        if (!control)
            throw new common_1.NotFoundException('Control not found');
        return this.prisma.riskControlMapping.create({
            data: {
                riskId,
                controlId,
            },
        });
    }
    async unlinkControl(riskId, controlId, organizationId) {
        const risk = await this.prisma.risk.findFirst({
            where: { id: riskId, organizationId },
        });
        if (!risk)
            throw new common_1.NotFoundException('Risk not found');
        return this.prisma.riskControlMapping.deleteMany({
            where: { riskId, controlId },
        });
    }
    async create(data, userId, orgId) {
        return this.createRisk({ ...data, ownerId: userId }, orgId);
    }
    async findAll(orgId) {
        return this.getRisks(orgId);
    }
    async update(id, data, orgId) {
        return this.updateRisk(id, data, orgId);
    }
    calculateLevel(score) {
        if (score >= 18)
            return 'CRITICAL';
        if (score >= 12)
            return 'HIGH';
        if (score >= 6)
            return 'MEDIUM';
        return 'LOW';
    }
};
exports.RisksService = RisksService;
exports.RisksService = RisksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RisksService);
//# sourceMappingURL=risks.service.js.map