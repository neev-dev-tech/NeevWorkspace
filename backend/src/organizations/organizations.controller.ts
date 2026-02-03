import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';
import * as bcrypt from 'bcrypt';

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
    constructor(private orgsService: OrganizationsService) { }

    @Get('me')
    async getMyOrg(@Req() req: any) {
        return this.orgsService.findOne(req.user.organizationId);
    }

    @Get('users')
    async getUsers(@Req() req: any) {
        return this.orgsService.getUsers(req.user.organizationId);
    }

    @Post('users')
    @UseGuards(RolesGuard)
    @Roles('ORG_ADMIN')
    async addUser(@Req() req: any, @Body() data: { email: string; fullName: string; role: string; password: string }) {
        const passwordHash = await bcrypt.hash(data.password, 12);
        return this.orgsService.addUser(req.user.organizationId, {
            email: data.email,
            fullName: data.fullName,
            role: data.role,
            passwordHash,
        }, req.user.id);
    }
}
