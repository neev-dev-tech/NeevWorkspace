import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FrameworksService {
    constructor(private prisma: PrismaService) { }

    async findAll() {
        return this.prisma.framework.findMany({
            include: { _count: { select: { controls: true } } },
        });
    }

    async findOne(id: string) {
        return this.prisma.framework.findUnique({
            where: { id },
            include: { controls: true },
        });
    }

    async create(data: { name: string; version: string; description?: string }) {
        return this.prisma.framework.create({ data });
    }

    async remove(id: string) {
        // Check for dependencies
        const framework = await this.prisma.framework.findUnique({
            where: { id },
            include: { _count: { select: { controls: true } } }
        });

        if (framework && framework._count.controls > 0) {
            throw new ConflictException('Cannot delete framework with existing controls');
        }

        return this.prisma.framework.delete({ where: { id } });
    }
}
