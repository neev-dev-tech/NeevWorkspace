import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ControlsService {
    constructor(private prisma: PrismaService) { }

    async findAll(frameworkId?: string) {
        return this.prisma.control.findMany({
            where: frameworkId ? { frameworkId } : {},
            include: {
                framework: { select: { name: true } },
                sourceMappings: { include: { targetControl: { include: { framework: true } } } },
                targetMappings: { include: { sourceControl: { include: { framework: true } } } }
            },
            orderBy: { controlCode: 'asc' },
        });
    }

    async findOne(id: string) {
        return this.prisma.control.findUnique({
            where: { id },
            include: {
                framework: true,
                evidences: { orderBy: { createdAt: 'desc' } },
            },
        });
    }

    async create(data: any) {
        return this.prisma.control.create({ data });
    }
}
