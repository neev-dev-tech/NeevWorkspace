import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TasksService {
    constructor(private prisma: PrismaService) { }

    async create(data: any, orgId: string) {
        return this.prisma.task.create({
            data: {
                ...data,
                organizationId: orgId,
            },
        });
    }

    async findAll(userId: string, orgId: string, role: string) {
        // If ADMIN, see all? Or just own?
        // "Tasks" usually means "My Worklist".
        // Admins might want to see "All Open Tasks".
        // For now, let's return Assigned to Me.
        return this.prisma.task.findMany({
            where: { assigneeId: userId, organizationId: orgId },
            orderBy: { dueDate: 'asc' },
            include: { assignee: { select: { fullName: true } } }
        });
    }

    async updateStatus(id: string, status: any) {
        return this.prisma.task.update({
            where: { id },
            data: { status },
        });
    }
}
