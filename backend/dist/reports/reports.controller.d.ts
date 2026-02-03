import { StreamableFile } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { Response as ExpressResponse } from 'express';
interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        organizationId: string;
    };
}
export declare class ReportsController {
    private reportService;
    constructor(reportService: ReportsService);
    generateReport(req: AuthenticatedRequest, options: {
        reportType: string;
        period?: string;
        isConfidential?: boolean;
    }): Promise<Record<string, unknown>>;
    listReports(req: AuthenticatedRequest, type?: string, status?: string, limit?: string): Promise<Record<string, unknown>[]>;
    getReport(reportId: string, req: AuthenticatedRequest): Promise<Record<string, unknown>>;
    finalizeReport(reportId: string, req: AuthenticatedRequest): Promise<Record<string, unknown>>;
    deleteReport(reportId: string): Promise<void>;
    generateExecutiveSummary(req: AuthenticatedRequest, body: {
        period?: string;
    }): Promise<Record<string, unknown>>;
    generateAuditTrail(req: AuthenticatedRequest, body: {
        period?: string;
    }): Promise<Record<string, unknown>>;
    generateComplianceStatus(req: AuthenticatedRequest, body: {
        period?: string;
    }): Promise<Record<string, unknown>>;
    generateRiskAssessment(req: AuthenticatedRequest, body: {
        period?: string;
    }): Promise<Record<string, unknown>>;
    downloadExecutiveSummaryPdf(req: AuthenticatedRequest, res: ExpressResponse): Promise<StreamableFile>;
    downloadAuditReportPdf(req: AuthenticatedRequest, res: ExpressResponse): Promise<StreamableFile>;
    downloadControlMatrixExcel(req: AuthenticatedRequest, res: ExpressResponse): Promise<StreamableFile>;
    downloadRiskRegisterPdf(req: AuthenticatedRequest, res: ExpressResponse): Promise<StreamableFile>;
}
export {};
