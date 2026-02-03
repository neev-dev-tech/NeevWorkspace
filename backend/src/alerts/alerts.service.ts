import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as nodemailer from 'nodemailer';

export interface AlertRule {
  id: string;
  organizationId: string;
  name: string;
  type: 'OVERDUE_EVIDENCE' | 'FAILED_CONTROL' | 'RISK_THRESHOLD' | 'POLICY_APPROVAL' | 'CUSTOM';
  condition: Record<string, any>; // e.g., { daysOverdue: 30, severity: 'HIGH' }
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
  relatedEntityId?: string; // Control ID, Risk ID, etc.
  relatedEntityType?: string; // 'CONTROL', 'RISK', 'EVIDENCE_TASK'
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

@Injectable()
export class AlertsService {
  private logger = new Logger('AlertsService');
  private transporter: nodemailer.Transporter;

  constructor(private prisma: PrismaService) {
    // Initialize email transporter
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

  /**
   * Create a new alert rule
   */
  async createAlertRule(dto: any, organizationId: string): Promise<AlertRule> {
    return this.prisma.alertRule.create({
      data: {
        ...dto,
        organizationId,
      },
    }) as any;
  }

  /**
   * Get all alert rules for organization
   */
  async getAlertRules(organizationId: string): Promise<AlertRule[]> {
    return this.prisma.alertRule.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    }) as any;
  }

  /**
   * Update alert rule
   */
  async updateAlertRule(ruleId: string, dto: any): Promise<AlertRule> {
    return this.prisma.alertRule.update({
      where: { id: ruleId },
      data: dto,
    }) as any;
  }

  /**
   * Delete alert rule
   */
  async deleteAlertRule(ruleId: string): Promise<void> {
    await this.prisma.alertRule.delete({
      where: { id: ruleId },
    });
  }

  /**
   * Get all alerts for organization
   */
  async getAlerts(
    organizationId: string,
    filters?: { status?: string; severity?: string; limit?: number },
  ): Promise<Alert[]> {
    const limit = filters?.limit || 50;
    return (this.prisma as any).alert.findMany({
      where: {
        organizationId,
        ...(filters?.status && { status: filters.status }),
        ...(filters?.severity && { severity: filters.severity }),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    }) as any;
  }

  /**
   * Create a new alert
   */
  async createAlert(dto: any, organizationId: string): Promise<Alert> {
    return (this.prisma as any).alert.create({
      data: {
        ...dto,
        organizationId,
      },
    }) as any;
  }

  /**
   * Acknowledge alert
   */
  async acknowledgeAlert(alertId: string): Promise<Alert> {
    return (this.prisma as any).alert.update({
      where: { id: alertId },
      data: { status: 'ACKNOWLEDGED' },
    }) as any;
  }

  /**
   * Resolve alert
   */
  async resolveAlert(alertId: string): Promise<Alert> {
    return (this.prisma as any).alert.update({
      where: { id: alertId },
      data: { status: 'RESOLVED', resolvedAt: new Date() },
    }) as any;
  }

  /**
   * Check for overdue evidence and create alerts
   */
  async checkOverdueEvidence(organizationId: string): Promise<void> {
    const overdueTasks = await (this.prisma as any).evidenceTask.findMany({
      where: {
        organizationId,
        status: { not: 'COMPLETED' },
        dueDate: {
          lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days overdue
        },
      },
      include: {
        control: { select: { id: true, controlCode: true } },
      },
    });

    for (const task of overdueTasks) {
      // Check if alert already exists for this task
      const existingAlert = await (this.prisma as any).alert.findFirst({
        where: {
          organizationId,
          relatedEntityId: task.id,
          status: { not: 'RESOLVED' },
        },
      });

      if (!existingAlert) {
        await this.createAlert(
          {
            title: `Overdue Evidence Task: ${task.title}`,
            description: `Evidence task "${task.title}" for control ${task.control?.controlCode} is overdue by more than 7 days`,
            severity: 'HIGH',
            relatedEntityId: task.id,
            relatedEntityType: 'EVIDENCE_TASK',
          },
          organizationId,
        );

        // Send email notification
        await this.notifyUsers(
          organizationId,
          `Overdue Evidence: ${task.title}`,
          `Task is ${this.daysOverdue(task.dueDate)} days overdue`,
        );
      }
    }
  }

  /**
   * Check for failed/draft controls and create alerts
   */
  async checkFailedControls(organizationId: string): Promise<void> {
    const draftControls = await (this.prisma as any).control.findMany({
      where: {
        organizationId,
        status: 'DRAFT',
      },
    });

    for (const control of draftControls) {
      const existingAlert = await (this.prisma as any).alert.findFirst({
        where: {
          organizationId,
          relatedEntityId: control.id,
          status: { not: 'RESOLVED' },
        },
      });

      if (!existingAlert) {
        await this.createAlert(
          {
            title: `Control Not Approved: ${control.controlCode}`,
            description: `Control ${control.controlCode} is in DRAFT status and requires approval`,
            severity: 'MEDIUM',
            relatedEntityId: control.id,
            relatedEntityType: 'CONTROL',
          },
          organizationId,
        );
      }
    }
  }

  /**
   * Check for high/critical risks and create alerts
   */
  async checkRiskThresholds(organizationId: string): Promise<void> {
    const highRisks = await this.prisma.risk.findMany({
      where: {
        organizationId,
        level: { in: ['HIGH', 'CRITICAL'] },
      },
    });

    for (const risk of highRisks) {
      const existingAlert = await (this.prisma as any).alert.findFirst({
        where: {
          organizationId,
          relatedEntityId: risk.id,
          status: { not: 'RESOLVED' },
        },
      });

      if (!existingAlert) {
        const severity = risk.level === 'CRITICAL' ? 'CRITICAL' : 'HIGH';
        await this.createAlert(
          {
            title: `${risk.level} Risk: ${risk.title}`,
            description: `Risk "${risk.title}" has ${risk.level} severity and needs attention. Score: ${risk.score}/25`,
            severity,
            relatedEntityId: risk.id,
            relatedEntityType: 'RISK',
          },
          organizationId,
        );

        if (severity === 'CRITICAL') {
          await this.notifyUsers(
            organizationId,
            `🚨 CRITICAL RISK ALERT: ${risk.title}`,
            `Risk score: ${risk.score}/25. Immediate action required.`,
          );
        }
      }
    }
  }
  /**
   * Send email notification to users
   */
  async notifyUsers(
    organizationId: string,
    subject: string,
    message: string,
  ): Promise<void> {
    try {
      const users = await this.prisma.user.findMany({
        where: { organizationId },
        select: { email: true },
      });

      if (users.length === 0) return;

      const recipientEmails = users.map((u) => u.email).join(', ');

      // Send email using nodemailer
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
    } catch (error) {
      this.logger.error('Failed to send alert notification', error);
    }
  }

  /**
   * Run all alert checks
   */
  async runAllChecks(organizationId: string): Promise<void> {
    this.logger.log(`Running alert checks for organization ${organizationId}`);
    try {
      await this.checkOverdueEvidence(organizationId);
      await this.checkFailedControls(organizationId);
      await this.checkRiskThresholds(organizationId);
      this.logger.log('Alert checks completed successfully');
    } catch (error) {
      this.logger.error('Error running alert checks', error);
    }
  }

  /**
   * Get alert summary for organization
   */
  async getAlertSummary(organizationId: string): Promise<{
    total: number;
    open: number;
    acknowledged: number;
    critical: number;
    high: number;
    byType: Record<string, number>;
  }> {
    const alerts = await this.prisma.alert.findMany({
      where: { organizationId },
    });

    return {
      total: alerts.length,
      open: alerts.filter((a) => (a as any).status === 'OPEN').length,
      acknowledged: alerts.filter((a) => (a as any).status === 'ACKNOWLEDGED').length,
      critical: alerts.filter((a) => (a as any).severity === 'CRITICAL').length,
      high: alerts.filter((a) => (a as any).severity === 'HIGH').length,
      byType: this.groupByType(alerts),
    };
  }

  /**
   * Helper to group alerts by type
   */
  private groupByType(alerts: any[]): Record<string, number> {
    return alerts.reduce(
      (acc, alert) => {
        acc[alert.relatedEntityType || 'OTHER'] =
          (acc[alert.relatedEntityType || 'OTHER'] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
  }

  /**
   * Helper to calculate days overdue
   */
  private daysOverdue(dueDate: Date): number {
    const now = new Date();
    const diffTime = now.getTime() - new Date(dueDate).getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }
}
