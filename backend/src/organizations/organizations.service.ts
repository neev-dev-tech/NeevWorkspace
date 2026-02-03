import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';

@Injectable()
export class OrganizationsService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditLogService
    ) { }

    async findOne(id: string) {
        return this.prisma.organization.findUnique({
            where: { id },
            include: {
                _count: { select: { users: true, policies: true, audits: true } },
            },
        });
    }

    async getUsers(orgId: string) {
        return this.prisma.user.findMany({
            where: { organizationId: orgId },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }

    async addUser(orgId: string, data: { email: string; fullName: string; role: string; passwordHash: string }, actorId: string) {
        const newUser = await this.prisma.user.create({
            data: {
                ...data,
                organizationId: orgId,
                role: data.role as any,
            },
        });

        // Log the action
        await this.auditService.log({
            action: 'USER_CREATE',
            entity: 'User',
            entityId: newUser.id,
            actorId: actorId,
            metadata: { role: data.role, email: data.email }
        });

        return newUser;
    }
}
