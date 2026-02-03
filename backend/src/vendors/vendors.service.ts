import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VendorsService {
    constructor(private prisma: PrismaService) { }

    async create(data: any, orgId: string) {
        return this.prisma.vendor.create({
            data: {
                ...data,
                organizationId: orgId,
            },
        });
    }

    async findAll(orgId: string) {
        return this.prisma.vendor.findMany({
            where: { organizationId: orgId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async update(id: string, data: any) {
        return this.prisma.vendor.update({
            where: { id },
            data,
        });
    }
}
