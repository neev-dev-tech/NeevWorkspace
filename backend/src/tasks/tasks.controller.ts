import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Post()
    create(@Request() req: any, @Body() createTaskDto: any) {
        // Auto-assign to self if not specified
        if (!createTaskDto.assigneeId) {
            createTaskDto.assigneeId = req.user.id;
        }
        return this.tasksService.create(createTaskDto, req.user.organizationId);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.tasksService.findAll(req.user.id, req.user.organizationId, req.user.role);
    }

    @Patch(':id/status')
    updateStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.tasksService.updateStatus(id, status);
    }
}
