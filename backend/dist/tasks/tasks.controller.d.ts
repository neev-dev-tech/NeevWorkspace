import { TasksService } from './tasks.service';
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(req: any, createTaskDto: any): Promise<{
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
    findAll(req: any): Promise<({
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
    updateStatus(id: string, status: string): Promise<{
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
