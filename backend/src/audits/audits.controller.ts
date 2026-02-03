import { Controller, Get, Post, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { AuditsService } from './audits.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('audits')
@UseGuards(JwtAuthGuard)
export class AuditsController {
    constructor(private auditsService: AuditsService) { }

    @Get()
    async findAll(@Req() req: any) {
        return this.auditsService.findAll(req.user.organizationId);
    }

    @Post()
    @UseGuards(RolesGuard)
    @Roles('ORG_ADMIN')
    async create(@Body() data: any, @Req() req: any) {
        return this.auditsService.create(data, req.user.organizationId);
    }

    @Patch(':id/status')
    @UseGuards(RolesGuard)
    @Roles('ORG_ADMIN', 'INTERNAL_AUDITOR', 'EXTERNAL_AUDITOR')
    async updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
        return this.auditsService.updateStatus(id, body.status);
    }
}
