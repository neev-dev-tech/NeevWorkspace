import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Request,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
  Response,
  StreamableFile,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { Response as ExpressResponse } from 'express';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    organizationId: string;
  };
}

@Controller('reports')
export class ReportsController {
  constructor(private reportService: ReportsService) {}

  @Post('generate')
  @HttpCode(HttpStatus.CREATED)
  async generateReport(
    @Request() req: AuthenticatedRequest,
    @Body() options: { reportType: string; period?: string; isConfidential?: boolean },
  ) {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;

    if (!organizationId || !userId) {
      throw new UnauthorizedException('User information not found in request');
    }

    if (!options.reportType) {
      throw new BadRequestException('reportType is required');
    }

    const validTypes = ['EXECUTIVE_SUMMARY', 'AUDIT_TRAIL', 'COMPLIANCE_STATUS', 'RISK_ASSESSMENT'];
    if (!validTypes.includes(options.reportType)) {
      throw new BadRequestException(`Invalid reportType. Must be one of: ${validTypes.join(', ')}`);
    }

    return this.reportService.createAndSaveReport(organizationId, userId, {
      organizationId,
      reportType: options.reportType as 'EXECUTIVE_SUMMARY' | 'AUDIT_TRAIL' | 'COMPLIANCE_STATUS' | 'RISK_ASSESSMENT',
      period: options.period,
      isConfidential: options.isConfidential,
    });
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async listReports(
    @Request() req: AuthenticatedRequest,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new UnauthorizedException('Organization ID not found in request');
    }

    const limitNum = limit ? parseInt(limit) : 50;
    if (isNaN(limitNum) || limitNum < 1) {
      throw new BadRequestException('limit must be a positive number');
    }

    return this.reportService.getReports(organizationId, {
      type,
      status,
      limit: limitNum,
    });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getReport(@Param('id') reportId: string, @Request() req: AuthenticatedRequest) {
    if (!reportId) {
      throw new BadRequestException('Report ID is required');
    }

    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new UnauthorizedException('Organization ID not found in request');
    }

    try {
      return await this.reportService.getReportDetails(reportId);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        throw new NotFoundException(`Report with ID ${reportId} not found`);
      }
      throw error;
    }
  }

  @Patch(':id/finalize')
  @HttpCode(HttpStatus.OK)
  async finalizeReport(@Param('id') reportId: string, @Request() req: AuthenticatedRequest) {
    if (!reportId) {
      throw new BadRequestException('Report ID is required');
    }

    const userId = req.user?.id;

    if (!userId) {
      throw new UnauthorizedException('User ID not found in request');
    }

    try {
      return await this.reportService.finalizeReport(reportId, userId);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        throw new NotFoundException(`Report with ID ${reportId} not found`);
      }
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteReport(@Param('id') reportId: string) {
    if (!reportId) {
      throw new BadRequestException('Report ID is required');
    }

    try {
      await this.reportService.deleteReport(reportId);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        throw new NotFoundException(`Report with ID ${reportId} not found`);
      }
      throw error;
    }
  }

  // Specific report endpoints
  @Post('executive-summary')
  @HttpCode(HttpStatus.CREATED)
  async generateExecutiveSummary(
    @Request() req: AuthenticatedRequest,
    @Body() body: { period?: string },
  ) {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;

    if (!organizationId || !userId) {
      throw new UnauthorizedException('User information not found in request');
    }

    return this.reportService.createAndSaveReport(organizationId, userId, {
      organizationId,
      reportType: 'EXECUTIVE_SUMMARY',
      period: body.period,
    });
  }

  @Post('audit-trail')
  @HttpCode(HttpStatus.CREATED)
  async generateAuditTrail(@Request() req: AuthenticatedRequest, @Body() body: { period?: string }) {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;

    if (!organizationId || !userId) {
      throw new UnauthorizedException('User information not found in request');
    }

    return this.reportService.createAndSaveReport(organizationId, userId, {
      organizationId,
      reportType: 'AUDIT_TRAIL',
      period: body.period,
    });
  }

  @Post('compliance-status')
  @HttpCode(HttpStatus.CREATED)
  async generateComplianceStatus(@Request() req: AuthenticatedRequest, @Body() body: { period?: string }) {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;

    if (!organizationId || !userId) {
      throw new UnauthorizedException('User information not found in request');
    }

    return this.reportService.createAndSaveReport(organizationId, userId, {
      organizationId,
      reportType: 'COMPLIANCE_STATUS',
      period: body.period,
    });
  }

  @Post('risk-assessment')
  @HttpCode(HttpStatus.CREATED)
  async generateRiskAssessment(@Request() req: AuthenticatedRequest, @Body() body: { period?: string }) {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;

    if (!organizationId || !userId) {
      throw new UnauthorizedException('User information not found in request');
    }

    return this.reportService.createAndSaveReport(organizationId, userId, {
      organizationId,
      reportType: 'RISK_ASSESSMENT',
      period: body.period,
    });
  }

  // PDF/Excel Download Endpoints

  @Get('executive-summary/pdf')
  async downloadExecutiveSummaryPdf(
    @Request() req: AuthenticatedRequest,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new UnauthorizedException('Organization ID not found in request');
    }

    const buffer = await this.reportService.generateExecutiveSummaryPdf(organizationId);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="executive-summary.pdf"',
      'Content-Length': buffer.length,
    });
    return new StreamableFile(buffer);
  }

  @Get('audit-report/pdf')
  async downloadAuditReportPdf(
    @Request() req: AuthenticatedRequest,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new UnauthorizedException('Organization ID not found in request');
    }

    const buffer = await this.reportService.generateAuditReportPdf(organizationId);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="audit-report.pdf"',
      'Content-Length': buffer.length,
    });
    return new StreamableFile(buffer);
  }

  @Get('control-matrix/excel')
  async downloadControlMatrixExcel(
    @Request() req: AuthenticatedRequest,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new UnauthorizedException('Organization ID not found in request');
    }

    const buffer = await this.reportService.generateControlMatrixExcel(organizationId);
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="control-matrix.xlsx"',
      'Content-Length': buffer.length,
    });
    return new StreamableFile(buffer);
  }

  @Get('risk-register/pdf')
  async downloadRiskRegisterPdf(
    @Request() req: AuthenticatedRequest,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new UnauthorizedException('Organization ID not found in request');
    }

    const buffer = await this.reportService.generateRiskRegisterPdf(organizationId);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="risk-register.pdf"',
      'Content-Length': buffer.length,
    });
    return new StreamableFile(buffer);
  }
}
