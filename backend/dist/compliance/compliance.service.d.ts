import { PrismaService } from '../prisma/prisma.service';
export interface ComplianceMetrics {
    overallScore: number;
    byFramework: Record<string, number>;
    byControl: Record<string, number>;
    trend: 'up' | 'down' | 'stable';
    lastUpdated: Date;
    summary: {
        total: number;
        compliant: number;
        nonCompliant: number;
        incomplete: number;
    };
}
export declare class ComplianceService {
    private prisma;
    constructor(prisma: PrismaService);
    calculateComplianceScore(organizationId: string): Promise<ComplianceMetrics>;
    private calculateControlCompliance;
    getFrameworkCompliance(organizationId: string, frameworkId: string): Promise<Record<string, number>>;
    getComplianceTrend(organizationId: string, days?: number): Promise<Array<{
        date: Date;
        score: number;
    }>>;
}
