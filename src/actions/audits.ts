'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

// ============================================
// GET ALL AUDITS
// ============================================
export async function getAudits(organizationId: string) {
    if (!organizationId) return [];

    try {
        const audits = await prisma.audit.findMany({
            where: { organizationId },
            orderBy: { startDate: 'desc' },
        });
        return audits;
    } catch (error) {
        console.error('Failed to fetch audits:', error);
        return [];
    }
}

// ============================================
// GET AUDITS BY TYPE
// ============================================
export async function getAuditsByType(organizationId: string, types: string[]) {
    if (!organizationId) return [];

    try {
        const audits = await prisma.audit.findMany({
            where: {
                organizationId,
            },
            orderBy: { startDate: 'desc' },
        });
        return audits;
    } catch (error) {
        console.error('Failed to fetch audits:', error);
        return [];
    }
}

// ============================================
// GET INTERNAL AUDITS
// ============================================
export async function getInternalAudits(organizationId: string) {
    return getAuditsByType(organizationId, ['INTERNAL_READINESS', 'SURVEILLANCE']);
}

// ============================================
// GET EXTERNAL AUDITS
// ============================================
export async function getExternalAudits(organizationId: string) {
    return getAuditsByType(organizationId, ['EXTERNAL_CERTIFICATION']);
}

// ============================================
// GET SINGLE AUDIT
// ============================================
export async function getAudit(id: string) {
    try {
        const audit = await prisma.audit.findUnique({
            where: { id }
        });
        return audit;
    } catch (error) {
        console.error('Failed to fetch audit:', error);
        return null;
    }
}

// ============================================
// CREATE AUDIT
// ============================================
export async function createAudit(
    organizationId: string,
    data: {
        title: string;
        frameworkId?: string;
        status: string;
        startDate: Date;
        endDate?: Date;
        auditorName?: string;
        type?: string;
        executionType?: string;
        auditorFirm?: string;
        framework?: string;
    }
) {
    try {
        const audit = await prisma.audit.create({
            data: {
                title: data.title,
                frameworkId: data.frameworkId || 'EXTERNAL_AUDIT',
                status: data.status,
                startDate: data.startDate,
                endDate: data.endDate || null,
                auditorName: data.auditorName || data.auditorFirm || null,
                organizationId,
            }
        });

        revalidatePath('/audits');
        revalidatePath('/audits/internal');
        revalidatePath('/audits/external');
        return { success: true, audit };
    } catch (error: any) {
        console.error('Failed to create audit:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// UPDATE AUDIT
// ============================================
export async function updateAudit(id: string, data: {
    title?: string;
    type?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
    executionType?: string;
    auditorFirm?: string;
}) {
    try {
        const audit = await prisma.audit.update({
            where: { id },
            data
        });

        revalidatePath('/audits');
        revalidatePath('/audits/internal');
        revalidatePath('/audits/external');
        return { success: true, audit };
    } catch (error: any) {
        console.error('Failed to update audit:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// UPDATE AUDIT STATUS
// ============================================
export async function updateAuditStatus(id: string, status: string) {
    try {
        const updateData: any = { status };

        // Set end date when completed
        if (status === 'COMPLETED') {
            updateData.endDate = new Date();
        }

        const audit = await prisma.audit.update({
            where: { id },
            data: updateData
        });

        revalidatePath('/audits');
        revalidatePath('/audits/internal');
        revalidatePath('/audits/external');
        return { success: true, audit };
    } catch (error: any) {
        console.error('Failed to update audit status:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// DELETE AUDIT
// ============================================
export async function deleteAudit(id: string) {
    try {
        await prisma.audit.delete({
            where: { id }
        });

        revalidatePath('/audits');
        revalidatePath('/audits/internal');
        revalidatePath('/audits/external');
        return { success: true };
    } catch (error: any) {
        console.error('Failed to delete audit:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// GET AUDIT STATS
// ============================================
export async function getAuditStats(organizationId: string) {
    try {
        const [total, planning, fieldwork, completed] = await Promise.all([
            prisma.audit.count({ where: { organizationId } }),
            prisma.audit.count({ where: { organizationId, status: 'PLANNING' } }),
            prisma.audit.count({ where: { organizationId, status: 'FIELDWORK' } }),
            prisma.audit.count({ where: { organizationId, status: 'COMPLETED' } })
        ]);

        return { total, planning, fieldwork, completed };
    } catch (error) {
        console.error('Failed to fetch audit stats:', error);
        return { total: 0, planning: 0, fieldwork: 0, completed: 0, internal: 0, external: 0 };
    }
}
