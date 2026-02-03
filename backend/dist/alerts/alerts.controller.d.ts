import { AlertsService } from './alerts.service';
export declare class AlertsController {
    private readonly alertsService;
    constructor(alertsService: AlertsService);
    getAlerts(req: any, status?: string, severity?: string, limit?: string): Promise<import("./alerts.service").Alert[]>;
    getAlertSummary(req: any): Promise<{
        total: number;
        open: number;
        acknowledged: number;
        critical: number;
        high: number;
        byType: Record<string, number>;
    }>;
    getAlert(id: string): Promise<import("./alerts.service").Alert>;
    acknowledgeAlert(id: string): Promise<import("./alerts.service").Alert>;
    resolveAlert(id: string): Promise<import("./alerts.service").Alert>;
    getAlertRules(req: any): Promise<import("./alerts.service").AlertRule[]>;
    createAlertRule(req: any, dto: any): Promise<import("./alerts.service").AlertRule>;
    updateAlertRule(ruleId: string, dto: any): Promise<import("./alerts.service").AlertRule>;
    deleteAlertRule(ruleId: string): Promise<void>;
    triggerAlertCheck(req: any): Promise<{
        status: string;
    }>;
}
