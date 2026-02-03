'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function getPolicies(organizationId: string) {
    if (!organizationId) return [];

    try {
        const [policies, totalUsers] = await Promise.all([
            prisma.policy.findMany({
                where: {
                    organizationId: organizationId,
                },
                include: {
                    _count: {
                        select: {
                            attestations: {
                                where: { status: 'ACKNOWLEDGED' }
                            }
                        }
                    }
                },
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            prisma.user.count({
                where: { organizationId }
            })
        ]);

        return policies.map(p => ({
            ...p,
            attestationCount: p._count.attestations,
            totalUsers,
            compliancePercentage: totalUsers > 0
                ? Math.round((p._count.attestations / totalUsers) * 100)
                : 0
        }));
    } catch (error) {
        console.error('Failed to fetch policies:', error);
        return [];
    }
}

import { AuditService } from '@/lib/audit';

// ... (getPolicies) ...

export async function createPolicy(
    organizationId: string,
    data: { title: string; content: string; version: string; department?: string; status?: string },
    user?: { id: string; email: string }
) {
    try {
        const policy = await prisma.policy.create({
            data: {
                name: data.title, // Mapping title to name
                content: data.content,
                version: data.version,
                // department: data.department, // Department not in schema
                status: data.status || 'DRAFT',
                organizationId,
                createdById: user?.id,
            }
        });

        if (user) {
            await AuditService.log({
                action: 'POLICY_CREATED',
                entityType: 'POLICY',
                entityId: policy.id,
                userId: user.id,
                userEmail: user.email,
                organizationId,
                metadata: { title: policy.name }
            });
        }

        revalidatePath('/policies');
        return { success: true };
    } catch (error: unknown) {
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function approvePolicy(
    policyId: string,
    user: { id: string; email: string, organizationId: string }
) {
    try {
        // Directives removed as types seem correct now
        const policy = await prisma.policy.findUnique({
            where: { id: policyId }
        });

        if (!policy) return { success: false, error: 'Policy not found' };

        // Segregation of Duties Check
        // Directives removed as types seem correct now
        if (policy.createdById === user.id) {
            return { success: false, error: 'SoD Violation: Creator cannot approve their own policy.' };
        }

        // Directives removed as types seem correct now
        await prisma.policy.update({
            where: { id: policyId },
            data: {
                status: 'APPROVED',
                approvedById: user.id
            }
        });

        await AuditService.log({
            action: 'POLICY_APPROVED',
            entityType: 'POLICY',
            entityId: policyId,
            userId: user.id,
            userEmail: user.email,
            organizationId: user.organizationId,
            metadata: { oldStatus: policy.status, newStatus: 'APPROVED' }
        });

        revalidatePath('/policies');
        return { success: true };

    } catch (error: unknown) {
        console.error('Approve policy error:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}
