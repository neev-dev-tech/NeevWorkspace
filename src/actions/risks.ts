'use server';

import { prisma } from '@/lib/db';

export async function getRisks(organizationId: string) {
    if (!organizationId) return [];

    try {
        const risks = await prisma.risk.findMany({
            where: {
                organizationId: organizationId,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return risks;
    } catch (error) {
        console.error('Failed to fetch risks:', error);
        return [];
    }
}

export async function createRisk(
    organizationId: string,
    data: {
        title: string;
        description?: string;
        category?: string;
        likelihood: number;
        impact: number;
        owner?: string;
    }
) {
    if (!organizationId) {
        return { success: false, error: 'Organization ID is required' };
    }

    try {
        const risk = await prisma.risk.create({
            data: {
                organizationId,
                title: data.title,
                description: data.description,
                category: data.category || 'Operational',
                likelihood: data.likelihood,
                impact: data.impact,
                riskScore: data.impact * data.likelihood,
                owner: data.owner || undefined,
            },
        });

        return { success: true, risk };
    } catch (error) {
        console.error('Failed to create risk:', error);
        return { success: false, error: 'Failed to create risk' };
    }
}
