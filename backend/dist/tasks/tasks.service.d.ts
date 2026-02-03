import { PrismaService } from '../prisma/prisma.service';
export declare class TasksService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: any, orgId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        entityId: string | null;
        description: string | null;
        title: string;
        status: import(".prisma/client").$Enums.TaskStatus;
        type: import(".prisma/client").$Enums.TaskType;
        priority: string;
        dueDate: Date | null;
        completedAt: Date | null;
        entityType: string | null;
        assigneeId: string;
    }>;
    findAll(userId: string, orgId: string, role: string): Promise<({
        assignee: {
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        entityId: string | null;
        description: string | null;
        title: string;
        status: import(".prisma/client").$Enums.TaskStatus;
        type: import(".prisma/client").$Enums.TaskType;
        priority: string;
        dueDate: Date | null;
        completedAt: Date | null;
        entityType: string | null;
        assigneeId: string;
    })[]>;
    updateStatus(id: string, status: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        entityId: string | null;
        description: string | null;
        title: string;
        status: import(".prisma/client").$Enums.TaskStatus;
        type: import(".prisma/client").$Enums.TaskType;
        priority: string;
        dueDate: Date | null;
        completedAt: Date | null;
        entityType: string | null;
        assigneeId: string;
    }>;
}
