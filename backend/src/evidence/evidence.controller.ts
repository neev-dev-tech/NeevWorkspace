import { Controller, Post, Get, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { EvidenceService } from './evidence.service';
import { CreateEvidenceDto, UpdateStatusDto } from './dto/evidence.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('evidence')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EvidenceController {
    constructor(private evidenceService: EvidenceService) { }

    @Post()
    @Roles('CONTROL_OWNER', 'ORG_ADMIN')
    async upload(@Body() dto: CreateEvidenceDto, @Req() req: any) {
        return this.evidenceService.create(dto, req.user);
    }

    @Get()
    async findAll(@Req() req: any) {
        return this.evidenceService.findAll(req.user.organizationId);
    }

    @Get('control/:controlId')
    async findByControl(@Param('controlId') controlId: string, @Req() req: any) {
        return this.evidenceService.findByControl(controlId, req.user.organizationId);
    }

    @Patch(':id/status')
    @Roles('INTERNAL_AUDITOR', 'EXTERNAL_AUDITOR')
    async updateStatus(
        @Param('id') id: string,
        @Body() dto: UpdateStatusDto,
        @Req() req: any,
    ) {
        return this.evidenceService.updateStatus(id, dto.status, req.user);
    }
}
