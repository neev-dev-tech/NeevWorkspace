'use server';

import { prisma } from '@/lib/db';


export async function getControls(organizationId: string) {
    if (!organizationId) return [];

    try {
        const controls = await prisma.control.findMany({
            where: {
                organizationId: organizationId,
            },
            include: {
                owner: {
                    select: { fullName: true, email: true },
                },
                evidence: {
                    include: { files: true, owner: true },
                    orderBy: { collectedAt: 'desc' }
                },
                risks: {
                    include: { risk: true }
                },
                frameworkMappings: {
                    include: { frameworkControl: { include: { framework: true } } }
                },
                policies: {
                    include: { policy: true }
                },
                complianceChecks: true,
                _count: {
                    select: { evidence: true, risks: true },
                },
            },
            orderBy: {
                controlCode: 'asc',
            },
        });
        return controls;
    } catch (error) {
        console.error('Failed to fetch controls:', error);
        return [];
    }
}

export async function createControl(
    organizationId: string,
    data: {
        title: string;
        description: string;
        frameworks: string;
        ownerId?: string;
    }
) {
    if (!organizationId) {
        return { success: false, error: 'Organization ID is required' };
    }

    try {
        // Generate a simple Control ID (e.g. C-001) or usage provided ID if we allowed manual entry
        const count = await prisma.control.count({
            where: { organizationId }
        });
        const controlCode = `C-${(count + 1).toString().padStart(3, '0')}`;

        const control = await prisma.control.create({
            data: {
                organizationId,
                controlCode,
                title: data.title,
                description: data.description,
                // frameworkIds was likely from old schema, new schema uses frameworkMappings
                // For simplified creation, we might skip frameworks or need a separate step
                // ignoring frameworks for now or we would need to create mappings
                ownerId: data.ownerId || undefined,
                status: 'DRAFT',
            },
        });

        return { success: true, control };
    } catch (error) {
        console.error('Failed to create control:', error);
        return { success: false, error: 'Failed to create control' };
    }
}
