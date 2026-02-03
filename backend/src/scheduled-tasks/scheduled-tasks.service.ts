import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AlertsService } from '../alerts/alerts.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScheduledTasksService {
  private logger = new Logger('ScheduledTasks');

  constructor(
    private alertsService: AlertsService,
    private prisma: PrismaService,
  ) {}

  /**
   * Run alert checks every 30 minutes
   */
  @Cron(CronExpression.EVERY_30_MINUTES)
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
    } catch (error) {
      this.logger.error('Error running alert checks', error);
    }
  }

  /**
   * Clean up old resolved alerts every day at 2 AM
   */
  @Cron('0 2 * * *')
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
    } catch (error) {
      this.logger.error('Error cleaning up old alerts', error);
    }
  }
}
