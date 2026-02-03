import { Controller, Get, UseGuards, Query, Req } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditLogController {
    constructor(private auditService: AuditLogService) { }

    @Get()
    @Roles('ORG_ADMIN')
    async getLogs(@Req() req: any) {
        // In a real app, strict filtering by OrgID is needed.
        return this.auditService.getByActor(req.user.id);
    }
}
