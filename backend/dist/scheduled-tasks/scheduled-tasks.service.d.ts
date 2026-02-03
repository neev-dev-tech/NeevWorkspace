import { AlertsService } from '../alerts/alerts.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class ScheduledTasksService {
    private alertsService;
    private prisma;
    private logger;
    constructor(alertsService: AlertsService, prisma: PrismaService);
    checkAlerts(): Promise<void>;
    cleanupOldAlerts(): Promise<void>;
}
