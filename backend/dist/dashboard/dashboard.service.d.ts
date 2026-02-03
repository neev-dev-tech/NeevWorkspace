import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getMetrics(userId: string, orgId: string, role: string): Promise<{
        complianceScore: number;
        totalRisks: number;
        criticalRisks: number;
        pendingTasks: number;
        riskBreakdown: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.RiskGroupByOutputType, "level"[]> & {
            _count: {
                level: number;
            };
        })[];
    }>;
}
