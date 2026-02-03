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
export declare class AuditLogService {
    private prisma;
    constructor(prisma: PrismaService);
    log(entry: LogEntry): Promise<{
        id: string;
        action: string;
        entity: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        ipAddress: string | null;
        userAgent: string | null;
        timestamp: Date;
        actorId: string;
    }>;
    getByEntity(entity: string, entityId: string): Promise<({
        actor: {
            email: string;
            fullName: string;
        };
    } & {
        id: string;
        action: string;
        entity: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        ipAddress: string | null;
        userAgent: string | null;
        timestamp: Date;
        actorId: string;
    })[]>;
    getByActor(actorId: string, limit?: number): Promise<{
        id: string;
        action: string;
        entity: string;
        entityId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        ipAddress: string | null;
        userAgent: string | null;
        timestamp: Date;
        actorId: string;
    }[]>;
}
export {};
