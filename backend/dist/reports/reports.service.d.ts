import { PrismaService } from '../prisma/prisma.service';
import { Risk } from '@prisma/client';
export interface ReportGenerationOptions {
    organizationId: string;
    reportType: 'EXECUTIVE_SUMMARY' | 'AUDIT_TRAIL' | 'COMPLIANCE_STATUS' | 'RISK_ASSESSMENT' | 'CONTROL_MATRIX' | 'RISK_REGISTER';
    period?: string;
    includeCharts?: boolean;
    isConfidential?: boolean;
    format?: 'json' | 'pdf' | 'excel';
}
export interface ComplianceSummary {
    overallScore: number;
    byFramework: Record<string, number>;
    trend: 'up' | 'down' | 'stable';
    changePercent: number;
}
export interface RiskSummary {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    topRisks: Risk[];
}
export interface AuditTrailEntry {
    id: string;
    action: string;
    actor: string;
    timestamp: Date;
    details?: string;
}
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    generateExecutiveSummary(organizationId: string, period?: string): Promise<Record<string, unknown>>;
    generateAuditTrail(organizationId: string, period?: string): Promise<Record<string, unknown>>;
    generateComplianceStatus(organizationId: string, period?: string): Promise<Record<string, unknown>>;
    generateRiskAssessment(organizationId: string, period?: string): Promise<Record<string, unknown>>;
    generateAuditReport(organizationId: string, period?: string): Promise<Record<string, unknown>>;
    createAndSaveReport(organizationId: string, userId: string, options: ReportGenerationOptions): Promise<Record<string, unknown>>;
    generateExecutiveSummaryPdf(organizationId: string): Promise<Buffer>;
    generateAuditReportPdf(organizationId: string): Promise<Buffer>;
    generateControlMatrixExcel(organizationId: string): Promise<Buffer>;
    generateRiskRegisterPdf(organizationId: string): Promise<Buffer>;
    getReports(organizationId: string, filters?: {
        type?: string;
        status?: string;
        limit?: number;
    }): Promise<Record<string, unknown>[]>;
    getReportDetails(reportId: string): Promise<Record<string, unknown>>;
    finalizeReport(reportId: string, userId: string): Promise<Record<string, unknown>>;
    deleteReport(reportId: string): Promise<void>;
    private calculateFrameworkScore;
    private calculateComplianceFromControls;
    private calculateOverallScore;
    private generateRecommendations;
    private getReportTitle;
    private getReportDescription;
    private groupBy;
}
