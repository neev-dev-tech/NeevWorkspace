'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function getOrganization(organizationId: string) {
    if (!organizationId) return null;
    try {
        const org = await prisma.organization.findUnique({
            where: { id: organizationId },
        });
        return org;
    } catch (error) {
        console.error('Error fetching organization:', error);
        return null;
    }
}

export async function updateOrganization(organizationId: string, data: { name: string; type?: string; domain?: string }) {
    if (!organizationId) return { success: false, error: 'Organization ID required' };
    try {
        const org = await prisma.organization.update({
            where: { id: organizationId },
            data: {
                name: data.name,
                type: data.type,
                domain: data.domain,
            },
        });
        revalidatePath('/organization');
        return { success: true, organization: org };
    } catch (error) {
        console.error('Error updating organization:', error);
        return { success: false, error: 'Failed to update organization profile' };
    }
}
