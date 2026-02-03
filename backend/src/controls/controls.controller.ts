import { Controller, Get, Post, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ControlsService } from './controls.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('controls')
@UseGuards(JwtAuthGuard)
export class ControlsController {
    constructor(private controlsService: ControlsService) { }

    @Get()
    async findAll(@Query('frameworkId') frameworkId?: string) {
        return this.controlsService.findAll(frameworkId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.controlsService.findOne(id);
    }

    @Post()
    async create(@Body() data: any) {
        return this.controlsService.create(data);
    }
}
