import { PrismaService } from '../prisma/prisma.service';
export interface AlertRule {
    id: string;
    organizationId: string;
    name: string;
    type: 'OVERDUE_EVIDENCE' | 'FAILED_CONTROL' | 'RISK_THRESHOLD' | 'POLICY_APPROVAL' | 'CUSTOM';
    condition: Record<string, any>;
    enabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface Alert {
    id: string;
    organizationId: string;
    ruleId: string;
    title: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
    relatedEntityId?: string;
    relatedEntityType?: string;
    createdAt: Date;
    updatedAt: Date;
    resolvedAt?: Date;
}
export declare class AlertsService {
    private prisma;
    private logger;
    private transporter;
    constructor(prisma: PrismaService);
    createAlertRule(dto: any, organizationId: string): Promise<AlertRule>;
    getAlertRules(organizationId: string): Promise<AlertRule[]>;
    updateAlertRule(ruleId: string, dto: any): Promise<AlertRule>;
    deleteAlertRule(ruleId: string): Promise<void>;
    getAlerts(organizationId: string, filters?: {
        status?: string;
        severity?: string;
        limit?: number;
    }): Promise<Alert[]>;
    createAlert(dto: any, organizationId: string): Promise<Alert>;
    acknowledgeAlert(alertId: string): Promise<Alert>;
    resolveAlert(alertId: string): Promise<Alert>;
    checkOverdueEvidence(organizationId: string): Promise<void>;
    checkFailedControls(organizationId: string): Promise<void>;
    checkRiskThresholds(organizationId: string): Promise<void>;
    notifyUsers(organizationId: string, subject: string, message: string): Promise<void>;
    runAllChecks(organizationId: string): Promise<void>;
    getAlertSummary(organizationId: string): Promise<{
        total: number;
        open: number;
        acknowledged: number;
        critical: number;
        high: number;
        byType: Record<string, number>;
    }>;
    private groupByType;
    private daysOverdue;
}
