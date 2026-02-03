import { Controller, Get, Post, Body, Query, UseGuards, Req } from '@nestjs/common';
import { PoliciesService } from './policies.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('policies')
@UseGuards(JwtAuthGuard)
export class PoliciesController {
    constructor(private policiesService: PoliciesService) { }

    @Get()
    async findAll(@Req() req: any, @Query('type') type?: string) {
        return this.policiesService.findAll(req.user.organizationId, type);
    }

    @Post()
    @UseGuards(RolesGuard)
    @Roles('ORG_ADMIN', 'EXTERNAL_AUDITOR') // Auditors can upload guidance
    async create(@Body() data: any, @Req() req: any) {
        return this.policiesService.create(data, req.user);
    }
}
