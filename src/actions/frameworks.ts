'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function getFrameworks(organizationId: string) {
    if (!organizationId) return [];
    try {
        const frameworks = await prisma.framework.findMany({
            where: { organizationId },
            orderBy: { createdAt: 'desc' },
        });
        return frameworks;
    } catch (error) {
        console.error('Error fetching frameworks:', error);
        return [];
    }
}

export async function getFrameworkDetails(frameworkId: string, organizationId: string) {
    if (!frameworkId || !organizationId) return null;
    try {
        const framework = await prisma.framework.findUnique({
            where: { id: frameworkId, organizationId },
            include: {
                frameworkControls: {
                    include: {
                        mappings: {
                            include: {
                                control: {
                                    include: {
                                        owner: {
                                            select: { fullName: true, email: true },
                                        },
                                        _count: {
                                            select: { evidence: true },
                                        },
                                        complianceChecks: {
                                            orderBy: { lastRunAt: 'desc' },
                                            take: 1
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
        return framework;
    } catch (error) {
        console.error('Error fetching framework details:', error);
        return null;
    }
}

export async function createFramework(organizationId: string, data: { name: string; description?: string }) {
    console.log('--- createFramework called ---', { organizationId, name: data.name });
    if (!organizationId) return { success: false, error: 'Organization ID required' };

    try {
        // Verify organization exists to avoid foreign key errors
        const org = await prisma.organization.findUnique({
            where: { id: organizationId }
        });

        if (!org) {
            return { success: false, error: 'Invalid organization session. Please log out and log in again.' };
        }

        const framework = await prisma.framework.create({
            data: {
                name: data.name,
                description: data.description,
                type: 'CUSTOM',
                organizationId,
            }
        });

        revalidatePath('/frameworks');
        return { success: true, framework };
    } catch (error) {
        console.error('Error creating framework:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to create framework' };
    }
}
