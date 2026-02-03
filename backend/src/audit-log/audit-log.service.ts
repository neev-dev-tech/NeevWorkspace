import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface LogEntry {
    action: string;
    entity: string;
    entityId: string;
    actorId: string;
    metadata?: any;
    ipAddress?: string;
    userAgent?: string;
}

@Injectable()
export class AuditLogService {
    constructor(private prisma: PrismaService) { }

    async log(entry: LogEntry) {
        // Immutable insert - no update/delete allowed
        return this.prisma.auditLog.create({
            data: {
                action: entry.action,
                entity: entry.entity,
                entityId: entry.entityId,
                actorId: entry.actorId,
                metadata: entry.metadata,
                ipAddress: entry.ipAddress,
                userAgent: entry.userAgent,
            },
        });
    }

    async getByEntity(entity: string, entityId: string) {
        return this.prisma.auditLog.findMany({
            where: { entity, entityId },
            include: { actor: { select: { fullName: true, email: true } } },
            orderBy: { timestamp: 'desc' },
        });
    }

    async getByActor(actorId: string, limit = 100) {
        return this.prisma.auditLog.findMany({
            where: { actorId },
            orderBy: { timestamp: 'desc' },
            take: limit,
        });
    }
}
