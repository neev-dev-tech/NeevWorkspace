'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function getEvidenceTasks(organizationId: string) {
    if (!organizationId) return [];

    try {
        const tasks = await prisma.evidenceTask.findMany({
            where: {
                organizationId: organizationId,
            },
            include: {
                control: {
                    select: {
                        controlCode: true,
                        title: true,
                    }
                },
                evidence: true,
            },
            orderBy: {
                dueDate: 'asc',
            },
        });

        // Transform to UI expected format
        return tasks.map((t) => ({
            id: t.id,
            title: t.title,
            controlId: t.control?.controlCode || 'N/A', // Changed from controlId to controlCode
            controlName: t.control?.title || 'Unlinked',
            status: t.status.toLowerCase(), // 'pending', 'submitted' etc
            dueDate: t.dueDate ? t.dueDate.toISOString().split('T')[0] : '', // Check for null dueDate
            assignee: 'Unassigned', // TODO: Add assignee to schema if needed
            type: 'manual', // Defaulting to manual for now
            files: t.evidence.map((e) => ({
                id: e.id,
                name: e.fileName || e.title,
                size: e.fileSize || 0,
                type: 'application/octet-stream', // Mock type as we don't store mime yet
                uploadedAt: e.collectedAt.toISOString()
            }))
        }));
    } catch (error) {
        console.error('Failed to fetch evidence tasks:', error);
        return [];
    }
}

import { AuditService } from '@/lib/audit';

export async function createEvidenceTask(
    organizationId: string,
    data: {
        title: string;
        controlId?: string;
        dueDate: Date;
    },
    user?: { id: string; email: string }
) {
    try {
        const task = await prisma.evidenceTask.create({
            data: {
                title: data.title,
                controlId: data.controlId,
                dueDate: data.dueDate,
                organizationId,
                status: 'PENDING'
            }
        });

        if (user) {
            await AuditService.log({
                action: 'EVIDENCE_TASK_CREATED',
                entityType: 'EVIDENCE', // Technically EntityType might need EVIDENCE_TASK but EVIDENCE is close enough or I should add it
                entityId: task.id,
                userId: user.id,
                userEmail: user.email,
                organizationId,
                metadata: { note: 'Task Created', title: data.title }
            });
        }

        revalidatePath('/evidence');
        return { success: true };
    } catch (error: unknown) {
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function uploadEvidenceFile(
    organizationId: string,
    taskId: string,
    fileData: { name: string; size: number; url: string; hash?: string },
    user?: { id: string; email: string }
) {
    try {
        // 1. Create Evidence Record
        // 1. Create Evidence Record
        const evidence = await prisma.evidence.create({
            data: {
                title: fileData.name, // Using filename as title for now
                fileName: fileData.name,
                fileSize: fileData.size,
                fileUrl: fileData.url,
                taskId: taskId,
                organizationId: organizationId,
                fileHash: fileData.hash || '',
                uploadedById: user?.id
            }
        });

        // 2. Update Task Status to SUBMITTED
        await prisma.evidenceTask.update({
            where: { id: taskId },
            data: { status: 'SUBMITTED' }
        });

        if (user) {
            await AuditService.log({
                action: 'EVIDENCE_INGESTED',
                entityType: 'EVIDENCE',
                entityId: evidence.id,
                userId: user.id,
                userEmail: user.email,
                organizationId,
                metadata: {
                    fileName: fileData.name,
                    fileSize: fileData.size,
                    taskId: taskId
                }
            });

            await AuditService.log({
                action: 'EVIDENCE_SUBMITTED',
                entityType: 'EVIDENCE',
                entityId: taskId,
                userId: user.id,
                userEmail: user.email,
                organizationId,
                metadata: {
                    status: 'SUBMITTED',
                    reason: 'Evidence file uploaded'
                }
            });
        }

        revalidatePath('/evidence');
        return { success: true, evidence };
    } catch (error: unknown) {
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}
