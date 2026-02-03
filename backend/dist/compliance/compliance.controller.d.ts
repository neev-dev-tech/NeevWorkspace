import { ComplianceService } from './compliance.service';
export declare class ComplianceController {
    private readonly complianceService;
    constructor(complianceService: ComplianceService);
    getComplianceScore(req: any): Promise<import("./compliance.service").ComplianceMetrics>;
    getFrameworkCompliance(frameworkId: string, req: any): Promise<Record<string, number>>;
    getComplianceTrend(days: string, req: any): Promise<{
        date: Date;
        score: number;
    }[]>;
}
