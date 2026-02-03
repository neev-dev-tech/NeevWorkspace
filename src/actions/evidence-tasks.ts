'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

// ============================================
// GET ALL EVIDENCE TASKS
// ============================================
export async function getEvidenceTasks(organizationId: string) {
    try {
        const tasks = await prisma.evidenceTask.findMany({
            where: { organizationId },
            orderBy: { createdAt: 'desc' }
        });
        return tasks;
    } catch (error) {
        console.error('Error fetching evidence tasks:', error);
        return [];
    }
}

// ============================================
// GET EVIDENCE TASK BY ID
// ============================================
export async function getEvidenceTask(id: string) {
    try {
        const task = await prisma.evidenceTask.findUnique({
            where: { id }
        });
        return task;
    } catch (error) {
        console.error('Error fetching evidence task:', error);
        return null;
    }
}

// ============================================
// CREATE EVIDENCE TASK
// ============================================
export async function createEvidenceTask(organizationId: string, data: {
    title: string;
    description?: string;
    controlId?: string;
    dueDate?: Date;
}) {
    try {
        const task = await prisma.evidenceTask.create({
            data: {
                title: data.title,
                description: data.description || null,
                status: 'PENDING',
                controlId: data.controlId || null,
                dueDate: data.dueDate || null,
                organizationId
            }
        });
        revalidatePath('/evidence');
        return { success: true, task };
    } catch (error) {
        console.error('Error creating evidence task:', error);
        return { success: false, error: 'Failed to create evidence task' };
    }
}

// ============================================
// UPDATE EVIDENCE TASK
// ============================================
export async function updateEvidenceTask(id: string, data: {
    title?: string;
    description?: string;
    status?: string;
    controlId?: string;
    dueDate?: Date;
}) {
    try {
        const task = await prisma.evidenceTask.update({
            where: { id },
            data
        });
        revalidatePath('/evidence');
        return { success: true, task };
    } catch (error) {
        console.error('Error updating evidence task:', error);
        return { success: false, error: 'Failed to update evidence task' };
    }
}

// ============================================
// SUBMIT EVIDENCE
// ============================================
export async function submitEvidence(id: string) {
    try {
        const task = await prisma.evidenceTask.update({
            where: { id },
            data: {
                status: 'SUBMITTED'
            }
        });
        revalidatePath('/evidence');
        return { success: true, task };
    } catch (error) {
        console.error('Error submitting evidence:', error);
        return { success: false, error: 'Failed to submit evidence' };
    }
}

// ============================================
// APPROVE/REJECT EVIDENCE
// ============================================
export async function reviewEvidence(id: string, approved: boolean) {
    try {
        const task = await prisma.evidenceTask.update({
            where: { id },
            data: {
                status: approved ? 'APPROVED' : 'REJECTED'
            }
        });
        revalidatePath('/evidence');
        return { success: true, task };
    } catch (error) {
        console.error('Error reviewing evidence:', error);
        return { success: false, error: 'Failed to review evidence' };
    }
}

// ============================================
// DELETE EVIDENCE TASK
// ============================================
export async function deleteEvidenceTask(id: string) {
    try {
        await prisma.evidenceTask.delete({
            where: { id }
        });
        revalidatePath('/evidence');
        return { success: true };
    } catch (error) {
        console.error('Error deleting evidence task:', error);
        return { success: false, error: 'Failed to delete evidence task' };
    }
}

// ============================================
// GET EVIDENCE TASK STATS
// ============================================
export async function getEvidenceTaskStats(organizationId: string) {
    try {
        const [total, pending, submitted, approved, rejected] = await Promise.all([
            prisma.evidenceTask.count({ where: { organizationId } }),
            prisma.evidenceTask.count({ where: { organizationId, status: 'PENDING' } }),
            prisma.evidenceTask.count({ where: { organizationId, status: 'SUBMITTED' } }),
            prisma.evidenceTask.count({ where: { organizationId, status: 'APPROVED' } }),
            prisma.evidenceTask.count({ where: { organizationId, status: 'REJECTED' } })
        ]);

        return { total, pending, submitted, approved, rejected };
    } catch (error) {
        console.error('Error fetching evidence task stats:', error);
        return { total: 0, pending: 0, submitted: 0, approved: 0, rejected: 0 };
    }
}
