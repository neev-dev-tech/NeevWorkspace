import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditsService {
    constructor(private prisma: PrismaService) { }

    async findAll(orgId: string) {
        return this.prisma.audit.findMany({
            where: { organizationId: orgId },
            include: { framework: { select: { name: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async create(data: any, orgId: string) {
        return this.prisma.audit.create({
            data: {
                title: data.title,
                type: data.type,
                status: 'PLANNING',
                startDate: new Date(data.startDate),
                endDate: data.endDate ? new Date(data.endDate) : null,
                organizationId: orgId,
                frameworkId: data.frameworkId,
            },
        });
    }

    async updateStatus(id: string, status: string) {
        return this.prisma.audit.update({
            where: { id },
            data: { status: status as any },
        });
    }
}
