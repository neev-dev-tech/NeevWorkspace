import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getMetrics(req: any): Promise<{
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
