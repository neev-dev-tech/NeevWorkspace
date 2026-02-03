"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduledTasksService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const alerts_service_1 = require("../alerts/alerts.service");
const prisma_service_1 = require("../prisma/prisma.service");
let ScheduledTasksService = class ScheduledTasksService {
    constructor(alertsService, prisma) {
        this.alertsService = alertsService;
        this.prisma = prisma;
        this.logger = new common_1.Logger('ScheduledTasks');
    }
    async checkAlerts() {
        this.logger.log('Running scheduled alert checks');
        try {
            const organizations = await this.prisma.organization.findMany({
                select: { id: true },
            });
            for (const org of organizations) {
                await this.alertsService.runAllChecks(org.id);
            }
            this.logger.log('Alert checks completed successfully');
        }
        catch (error) {
            this.logger.error('Error running alert checks', error);
        }
    }
    async cleanupOldAlerts() {
        this.logger.log('Cleaning up old resolved alerts');
        try {
            const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            const result = await this.prisma.alert.deleteMany({
                where: {
                    status: 'RESOLVED',
                    resolvedAt: {
                        lt: thirtyDaysAgo,
                    },
                },
            });
            this.logger.log(`Deleted ${result.count} old resolved alerts`);
        }
        catch (error) {
            this.logger.error('Error cleaning up old alerts', error);
        }
    }
};
exports.ScheduledTasksService = ScheduledTasksService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_30_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ScheduledTasksService.prototype, "checkAlerts", null);
__decorate([
    (0, schedule_1.Cron)('0 2 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ScheduledTasksService.prototype, "cleanupOldAlerts", null);
exports.ScheduledTasksService = ScheduledTasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [alerts_service_1.AlertsService,
        prisma_service_1.PrismaService])
], ScheduledTasksService);
//# sourceMappingURL=scheduled-tasks.service.js.map