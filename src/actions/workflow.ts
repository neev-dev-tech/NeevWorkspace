'use server';

import { prisma } from '@/lib/db';
import { ControlStatus, SystemRole } from '@/types/domain';
import { revalidatePath } from 'next/cache';

// Valid Transitions Logic
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
    [ControlStatus.DRAFT]: [ControlStatus.EVIDENCE_SUBMITTED],
    [ControlStatus.EVIDENCE_SUBMITTED]: [ControlStatus.INTERNAL_REVIEW, ControlStatus.DRAFT], // Draft if rejected? or Internal Review if Auditor picks it up
    [ControlStatus.INTERNAL_REVIEW]: [ControlStatus.INTERNAL_APPROVED, ControlStatus.INTERNAL_REJECTED],
    [ControlStatus.INTERNAL_REJECTED]: [ControlStatus.DRAFT, ControlStatus.EVIDENCE_SUBMITTED], // Back to fix
    [ControlStatus.INTERNAL_APPROVED]: [ControlStatus.EXTERNAL_REVIEW],
    [ControlStatus.EXTERNAL_REVIEW]: [ControlStatus.EXTERNAL_ACCEPTED, ControlStatus.EXTERNAL_NC_RAISED],
    [ControlStatus.EXTERNAL_NC_RAISED]: [ControlStatus.INTERNAL_REVIEW, ControlStatus.DRAFT], // Back to fix
    [ControlStatus.EXTERNAL_ACCEPTED]: [ControlStatus.CLOSED],
    [ControlStatus.CLOSED]: [ControlStatus.DRAFT], // Re-open?
};

// Permission Logic (Simplified for MVP)
function canTransition(role: string, currentStatus: string, newStatus: string): boolean {
    if (role === SystemRole.PLATFORM_ADMIN) return true;

    // Control Owner can only submit evidence or move back to draft
    if (role === SystemRole.CONTROL_OWNER) {
        if (currentStatus === ControlStatus.DRAFT && newStatus === ControlStatus.EVIDENCE_SUBMITTED) return true;
        if (newStatus === ControlStatus.EVIDENCE_SUBMITTED) return true; // Re-submit
        return false;
    }

    // Internal Auditor
    if (role === SystemRole.INTERNAL_AUDITOR) {
        const validCurrentStatuses = [ControlStatus.EVIDENCE_SUBMITTED, ControlStatus.INTERNAL_REVIEW] as string[];
        const validNewStatuses = [ControlStatus.INTERNAL_REVIEW, ControlStatus.INTERNAL_APPROVED, ControlStatus.INTERNAL_REJECTED] as string[];
        if (validCurrentStatuses.includes(currentStatus)) {
            return validNewStatuses.includes(newStatus);
        }
        return false;
    }

    // External Auditor
    if (role === SystemRole.EXTERNAL_AUDITOR) {
        const validCurrentStatuses = [ControlStatus.INTERNAL_APPROVED, ControlStatus.EXTERNAL_REVIEW] as string[];
        const validNewStatuses = [ControlStatus.EXTERNAL_REVIEW, ControlStatus.EXTERNAL_ACCEPTED, ControlStatus.EXTERNAL_NC_RAISED] as string[];
        if (validCurrentStatuses.includes(currentStatus)) {
            return validNewStatuses.includes(newStatus);
        }
        return false;
    }

    return false;
}

export async function updateControlStatus(
    controlId: string,
    newStatus: string,
    userId: string,
    role: string,
    comment?: string
) {
    try {
        const control = await prisma.control.findUnique({ where: { id: controlId } });
        if (!control) throw new Error('Control not found');

        // 1. Validate Transition
        const validNextSteps = ALLOWED_TRANSITIONS[control.status] || [];
        if (!validNextSteps.includes(newStatus)) {
            throw new Error(`Invalid transition from ${control.status} to ${newStatus}`);
        }

        // 2. Validate Permissions
        if (!canTransition(role, control.status, newStatus)) {
            throw new Error(`User with role ${role} cannot perform this action`);
        }

        // 3. Update DB
        await prisma.$transaction([
            prisma.control.update({
                where: { id: controlId },
                data: { status: newStatus }
            }),
            prisma.reviewComment.create({
                data: {
                    controlId,
                    userId,
                    decision: newStatus,
                    comment: comment || `Status changed to ${newStatus}`,
                }
            }),
            prisma.auditLog.create({
                data: {
                    action: 'STATUS_CHANGE',
                    entityType: 'CONTROL',
                    entityId: controlId,
                    userId: userId,
                    userEmail: 'system@log.com', // In real app, fetch user email
                    organizationId: control.organizationId,
                    metadata: JSON.stringify({ old: control.status, new: newStatus })
                }
            })
        ]);

        revalidatePath(`/frameworks/${controlId}`);
        return { success: true };
    } catch (error: any) {
        console.error('Update Status Failed:', error);
        return { success: false, error: error.message };
    }
}

export async function addComment(controlId: string, userId: string, comment: string) {
    try {
        await prisma.reviewComment.create({
            data: {
                controlId,
                userId,
                decision: 'COMMENT',
                comment,
            }
        });
        revalidatePath(`/frameworks/${controlId}`);
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
