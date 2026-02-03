import { Controller, Get, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { FrameworksService } from './frameworks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('frameworks')
@UseGuards(JwtAuthGuard)
export class FrameworksController {
    constructor(private frameworksService: FrameworksService) { }

    @Get()
    async findAll() {
        return this.frameworksService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.frameworksService.findOne(id);
    }

    @Post()
    @UseGuards(RolesGuard)
    @Roles('ORG_ADMIN')
    async create(@Body() data: { name: string; version: string; description?: string }) {
        return this.frameworksService.create(data);
    }

    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles('ORG_ADMIN')
    async remove(@Param('id') id: string) {
        return this.frameworksService.remove(id);
    }
}
