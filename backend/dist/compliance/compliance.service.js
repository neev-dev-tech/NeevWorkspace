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
exports.ComplianceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ComplianceService = class ComplianceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async calculateComplianceScore(organizationId) {
        const controls = await this.prisma.control.findMany({
            where: { organizationId },
            include: {
                evidence: true,
                evidenceTasks: {
                    where: { organizationId },
                },
                frameworkMappings: {
                    include: {
                        framework: {
                            select: { name: true },
                        },
                    },
                },
            },
        });
        if (controls.length === 0) {
            return {
                overallScore: 0,
                byFramework: {},
                byControl: {},
                trend: 'stable',
                lastUpdated: new Date(),
                summary: {
                    total: 0,
                    compliant: 0,
                    nonCompliant: 0,
                    incomplete: 0,
                },
            };
        }
        const controlScores = {};
        const frameworkScores = {};
        let compliant = 0;
        let nonCompliant = 0;
        let incomplete = 0;
        for (const control of controls) {
            const score = this.calculateControlCompliance(control.evidence, control.evidenceTasks, control.status);
            controlScores[control.id] = score;
            if (score >= 80) {
                compliant++;
            }
            else if (score < 40) {
                nonCompliant++;
            }
            else {
                incomplete++;
            }
            for (const mapping of control.frameworkMappings) {
                const frameworkName = mapping.framework.name;
                if (!frameworkScores[frameworkName]) {
                    frameworkScores[frameworkName] = [];
                }
                frameworkScores[frameworkName].push(score);
            }
        }
        const byFramework = {};
        for (const [framework, scores] of Object.entries(frameworkScores)) {
            byFramework[framework] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        }
        const allScores = Object.values(controlScores);
        const overallScore = allScores.length > 0
            ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
            : 0;
        return {
            overallScore,
            byFramework,
            byControl: controlScores,
            trend: 'stable',
            lastUpdated: new Date(),
            summary: {
                total: controls.length,
                compliant,
                nonCompliant,
                incomplete,
            },
        };
    }
    calculateControlCompliance(evidences, tasks, status) {
        let score = 0;
        const statusScores = {
            DRAFT: 0,
            PENDING_EVIDENCE: 10,
            EVIDENCE_SUBMITTED: 20,
            INTERNAL_REVIEW: 30,
            INTERNAL_APPROVED: 40,
            EXTERNAL_REVIEW: 35,
        };
        score += statusScores[status] || 0;
        const countScore = Math.min(evidences.length * 5, 30);
        score += countScore;
        if (tasks.length > 0) {
            const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
            const taskScore = Math.round((completedTasks / tasks.length) * 20);
            score += taskScore;
        }
        if (evidences.length > 0) {
            const latestEvidence = evidences.reduce((latest, ev) => new Date(ev.createdAt) > new Date(latest.createdAt) ? ev : latest);
            const daysSinceUpload = Math.floor((Date.now() - new Date(latestEvidence.createdAt).getTime()) /
                (1000 * 60 * 60 * 24));
            if (daysSinceUpload <= 30) {
                score += 10;
            }
            else if (daysSinceUpload <= 90) {
                score += 7;
            }
            else if (daysSinceUpload <= 180) {
                score += 3;
            }
        }
        return Math.min(Math.max(score, 0), 100);
    }
    async getFrameworkCompliance(organizationId, frameworkId) {
        const controls = await this.prisma.control.findMany({
            where: {
                organizationId,
                frameworkMappings: {
                    some: {
                        frameworkId,
                    },
                },
            },
            include: {
                evidence: true,
                evidenceTasks: {
                    where: { organizationId },
                },
            },
        });
        const controlScores = {};
        for (const control of controls) {
            const score = this.calculateControlCompliance(control.evidence, control.evidenceTasks, control.status);
            controlScores[control.controlCode] = score;
        }
        return controlScores;
    }
    async getComplianceTrend(organizationId, days = 30) {
        const metrics = await this.calculateComplianceScore(organizationId);
        return [
            {
                date: new Date(),
                score: metrics.overallScore,
            },
        ];
    }
};
exports.ComplianceService = ComplianceService;
exports.ComplianceService = ComplianceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ComplianceService);
//# sourceMappingURL=compliance.service.js.map