import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    async getMetrics(userId: string, orgId: string, role: string) {
        // 1. Compliance Score (Simulated logic: controls with evidence vs total)
        // For MVP, just count controls. Real impl needs mapping.
        const totalControls = await this.prisma.control.count(); // Across all frameworks? No, should be active framework.
        // Let's count Evidence as proxy for progress.
        const evidenceCount = await this.prisma.evidence.count({ where: { organizationId: orgId } });

        // 2. Risk Summary
        const risks = await this.prisma.risk.groupBy({
            by: ['level'],
            where: { organizationId: orgId },
            _count: { level: true },
        });

        // 3. User Tasks (Pending)
        const pendingTasks = await this.prisma.task.count({
            where: { assigneeId: userId, status: 'PENDING' },
        });

        // 4. Critical Risks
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
}
