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
exports.AlertsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const nodemailer = require("nodemailer");
let AlertsService = class AlertsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger('AlertsService');
        this.transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST || 'localhost',
            port: parseInt(process.env.MAIL_PORT || '1025'),
            secure: false,
            auth: process.env.MAIL_USER
                ? {
                    user: process.env.MAIL_USER,
                    pass: process.env.MAIL_PASSWORD,
                }
                : undefined,
        });
    }
    async createAlertRule(dto, organizationId) {
        return this.prisma.alertRule.create({
            data: {
                ...dto,
                organizationId,
            },
        });
    }
    async getAlertRules(organizationId) {
        return this.prisma.alertRule.findMany({
            where: { organizationId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateAlertRule(ruleId, dto) {
        return this.prisma.alertRule.update({
            where: { id: ruleId },
            data: dto,
        });
    }
    async deleteAlertRule(ruleId) {
        await this.prisma.alertRule.delete({
            where: { id: ruleId },
        });
    }
    async getAlerts(organizationId, filters) {
        const limit = filters?.limit || 50;
        return this.prisma.alert.findMany({
            where: {
                organizationId,
                ...(filters?.status && { status: filters.status }),
                ...(filters?.severity && { severity: filters.severity }),
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    async createAlert(dto, organizationId) {
        return this.prisma.alert.create({
            data: {
                ...dto,
                organizationId,
            },
        });
    }
    async acknowledgeAlert(alertId) {
        return this.prisma.alert.update({
            where: { id: alertId },
            data: { status: 'ACKNOWLEDGED' },
        });
    }
    async resolveAlert(alertId) {
        return this.prisma.alert.update({
            where: { id: alertId },
            data: { status: 'RESOLVED', resolvedAt: new Date() },
        });
    }
    async checkOverdueEvidence(organizationId) {
        const overdueTasks = await this.prisma.evidenceTask.findMany({
            where: {
                organizationId,
                status: { not: 'COMPLETED' },
                dueDate: {
                    lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                },
            },
            include: {
                control: { select: { id: true, controlCode: true } },
            },
        });
        for (const task of overdueTasks) {
            const existingAlert = await this.prisma.alert.findFirst({
                where: {
                    organizationId,
                    relatedEntityId: task.id,
                    status: { not: 'RESOLVED' },
                },
            });
            if (!existingAlert) {
                await this.createAlert({
                    title: `Overdue Evidence Task: ${task.title}`,
                    description: `Evidence task "${task.title}" for control ${task.control?.controlCode} is overdue by more than 7 days`,
                    severity: 'HIGH',
                    relatedEntityId: task.id,
                    relatedEntityType: 'EVIDENCE_TASK',
                }, organizationId);
                await this.notifyUsers(organizationId, `Overdue Evidence: ${task.title}`, `Task is ${this.daysOverdue(task.dueDate)} days overdue`);
            }
        }
    }
    async checkFailedControls(organizationId) {
        const draftControls = await this.prisma.control.findMany({
            where: {
                organizationId,
                status: 'DRAFT',
            },
        });
        for (const control of draftControls) {
            const existingAlert = await this.prisma.alert.findFirst({
                where: {
                    organizationId,
                    relatedEntityId: control.id,
                    status: { not: 'RESOLVED' },
                },
            });
            if (!existingAlert) {
                await this.createAlert({
                    title: `Control Not Approved: ${control.controlCode}`,
                    description: `Control ${control.controlCode} is in DRAFT status and requires approval`,
                    severity: 'MEDIUM',
                    relatedEntityId: control.id,
                    relatedEntityType: 'CONTROL',
                }, organizationId);
            }
        }
    }
    async checkRiskThresholds(organizationId) {
        const highRisks = await this.prisma.risk.findMany({
            where: {
                organizationId,
                level: { in: ['HIGH', 'CRITICAL'] },
            },
        });
        for (const risk of highRisks) {
            const existingAlert = await this.prisma.alert.findFirst({
                where: {
                    organizationId,
                    relatedEntityId: risk.id,
                    status: { not: 'RESOLVED' },
                },
            });
            if (!existingAlert) {
                const severity = risk.level === 'CRITICAL' ? 'CRITICAL' : 'HIGH';
                await this.createAlert({
                    title: `${risk.level} Risk: ${risk.title}`,
                    description: `Risk "${risk.title}" has ${risk.level} severity and needs attention. Score: ${risk.score}/25`,
                    severity,
                    relatedEntityId: risk.id,
                    relatedEntityType: 'RISK',
                }, organizationId);
                if (severity === 'CRITICAL') {
                    await this.notifyUsers(organizationId, `🚨 CRITICAL RISK ALERT: ${risk.title}`, `Risk score: ${risk.score}/25. Immediate action required.`);
                }
            }
        }
    }
    async notifyUsers(organizationId, subject, message) {
        try {
            const users = await this.prisma.user.findMany({
                where: { organizationId },
                select: { email: true },
            });
            if (users.length === 0)
                return;
            const recipientEmails = users.map((u) => u.email).join(', ');
            await this.transporter.sendMail({
                to: recipientEmails,
                subject: `[GRC Alert] ${subject}`,
                html: `
          <h2>${subject}</h2>
          <p>${message}</p>
          <p>
            <a href="${process.env.APP_URL || 'http://localhost:3000'}/alerts" style="background-color: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
              View Alert
            </a>
          </p>
        `,
                from: process.env.MAIL_FROM || 'alerts@grc-platform.local',
            });
            this.logger.log(`Alert notification sent to ${users.length} users`);
        }
        catch (error) {
            this.logger.error('Failed to send alert notification', error);
        }
    }
    async runAllChecks(organizationId) {
        this.logger.log(`Running alert checks for organization ${organizationId}`);
        try {
            await this.checkOverdueEvidence(organizationId);
            await this.checkFailedControls(organizationId);
            await this.checkRiskThresholds(organizationId);
            this.logger.log('Alert checks completed successfully');
        }
        catch (error) {
            this.logger.error('Error running alert checks', error);
        }
    }
    async getAlertSummary(organizationId) {
        const alerts = await this.prisma.alert.findMany({
            where: { organizationId },
        });
        return {
            total: alerts.length,
            open: alerts.filter((a) => a.status === 'OPEN').length,
            acknowledged: alerts.filter((a) => a.status === 'ACKNOWLEDGED').length,
            critical: alerts.filter((a) => a.severity === 'CRITICAL').length,
            high: alerts.filter((a) => a.severity === 'HIGH').length,
            byType: this.groupByType(alerts),
        };
    }
    groupByType(alerts) {
        return alerts.reduce((acc, alert) => {
            acc[alert.relatedEntityType || 'OTHER'] =
                (acc[alert.relatedEntityType || 'OTHER'] || 0) + 1;
            return acc;
        }, {});
    }
    daysOverdue(dueDate) {
        const now = new Date();
        const diffTime = now.getTime() - new Date(dueDate).getTime();
        return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    }
};
exports.AlertsService = AlertsService;
exports.AlertsService = AlertsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AlertsService);
//# sourceMappingURL=alerts.service.js.map