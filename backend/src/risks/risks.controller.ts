import { Controller, Get, Post, Body, UseGuards, Request, Patch, Param, Delete, Query } from '@nestjs/common';
import { RisksService } from './risks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('risks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RisksController {
  constructor(private readonly risksService: RisksService) {}

  // Get risk heatmap data
  @Get('heatmap')
  async getHeatmap(@Request() req: any) {
    return this.risksService.getHeatmapData(req.user.organizationId);
  }

  // Get risk summary statistics
  @Get('summary')
  async getSummary(@Request() req: any) {
    return this.risksService.getRiskSummary(req.user.organizationId);
  }

  // Get all risks (with optional filtering)
  @Get()
  async findAll(
    @Request() req: any,
    @Query('category') category?: string,
    @Query('level') level?: string,
  ) {
    return this.risksService.getRisks(req.user.organizationId, { category, level });
  }

  // Get single risk by ID
  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.risksService.getRisk(id);
  }

  // Create new risk
  @Post()
  @Roles('ORG_ADMIN', 'CONTROL_OWNER')
  async create(@Request() req: any, @Body() createRiskDto: any) {
    return this.risksService.createRisk(
      { ...createRiskDto, ownerId: req.user.id },
      req.user.organizationId,
    );
  }

  // Update risk
  @Patch(':id')
  @Roles('ORG_ADMIN', 'CONTROL_OWNER')
  async update(@Param('id') id: string, @Body() updateRiskDto: any, @Request() req: any) {
    return this.risksService.updateRisk(id, updateRiskDto, req.user.organizationId);
  }

  // Delete risk
  @Delete(':id')
  @Roles('ORG_ADMIN', 'CONTROL_OWNER')
  async delete(@Param('id') id: string, @Request() req: any) {
    return this.risksService.deleteRisk(id, req.user.organizationId);
  }

  // Link control to risk (as mitigation)
  @Post(':id/link-control')
  @Roles('ORG_ADMIN', 'CONTROL_OWNER')
  async linkControl(
    @Param('id') riskId: string,
    @Body() body: { controlId: string },
    @Request() req: any,
  ) {
    return this.risksService.linkControl(riskId, body.controlId, req.user.organizationId);
  }

  // Unlink control from risk
  @Delete(':id/unlink-control/:controlId')
  @Roles('ORG_ADMIN', 'CONTROL_OWNER')
  async unlinkControl(
    @Param('id') riskId: string,
    @Param('controlId') controlId: string,
    @Request() req: any,
  ) {
    return this.risksService.unlinkControl(riskId, controlId, req.user.organizationId);
  }
}
