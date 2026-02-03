import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  /**
   * Get all alerts for organization
   */
  @Get()
  async getAlerts(
    @Request() req: any,
    @Query('status') status?: string,
    @Query('severity') severity?: string,
    @Query('limit') limit?: string,
  ) {
    return this.alertsService.getAlerts(req.user.organizationId, {
      status,
      severity,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  /**
   * Get alert summary
   */
  @Get('summary')
  async getAlertSummary(@Request() req: any) {
    return this.alertsService.getAlertSummary(req.user.organizationId);
  }

  /**
   * Get single alert
   */
  @Get(':id')
  async getAlert(@Param('id') id: string) {
    const alert = await this.alertsService.getAlerts('', {});
    return alert.find((a) => a.id === id);
  }

  /**
   * Acknowledge alert
   */
  @Patch(':id/acknowledge')
  async acknowledgeAlert(@Param('id') id: string) {
    return this.alertsService.acknowledgeAlert(id);
  }

  /**
   * Resolve alert
   */
  @Patch(':id/resolve')
  async resolveAlert(@Param('id') id: string) {
    return this.alertsService.resolveAlert(id);
  }

  /**
   * Get alert rules
   */
  @Get('rules')
  async getAlertRules(@Request() req: any) {
    return this.alertsService.getAlertRules(req.user.organizationId);
  }

  /**
   * Create alert rule
   */
  @Post('rules')
  async createAlertRule(@Request() req: any, @Body() dto: any) {
    return this.alertsService.createAlertRule(dto, req.user.organizationId);
  }

  /**
   * Update alert rule
   */
  @Patch('rules/:ruleId')
  async updateAlertRule(@Param('ruleId') ruleId: string, @Body() dto: any) {
    return this.alertsService.updateAlertRule(ruleId, dto);
  }

  /**
   * Delete alert rule
   */
  @Delete('rules/:ruleId')
  async deleteAlertRule(@Param('ruleId') ruleId: string) {
    return this.alertsService.deleteAlertRule(ruleId);
  }

  /**
   * Trigger alert checks manually
   */
  @Post('check')
  async triggerAlertCheck(@Request() req: any) {
    await this.alertsService.runAllChecks(req.user.organizationId);
    return { status: 'Alert checks completed' };
  }
}
