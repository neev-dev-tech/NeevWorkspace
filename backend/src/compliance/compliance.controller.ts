import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ComplianceService } from './compliance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('compliance')
@UseGuards(JwtAuthGuard)
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Get('score')
  async getComplianceScore(@Request() req: any) {
    return this.complianceService.calculateComplianceScore(
      req.user.organizationId,
    );
  }

  @Get('framework/:frameworkId')
  async getFrameworkCompliance(
    @Query('frameworkId') frameworkId: string,
    @Request() req: any,
  ) {
    return this.complianceService.getFrameworkCompliance(
      req.user.organizationId,
      frameworkId,
    );
  }

  @Get('trend')
  async getComplianceTrend(
    @Query('days') days: string = '30',
    @Request() req: any,
  ) {
    return this.complianceService.getComplianceTrend(
      req.user.organizationId,
      parseInt(days, 10),
    );
  }
}
