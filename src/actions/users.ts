'use server';

import { prisma } from '@/lib/db';

export async function getOrganizationUsers(organizationId: string) {
    if (!organizationId) return [];

    try {
        const users = await prisma.user.findMany({
            where: {
                organizationId: organizationId,
            },
            orderBy: {
                createdAt: 'asc',
            },
            include: {
                _count: {
                    select: { assignedControls: true }
                }
            }
        });
        return users;
    } catch (error) {
        console.error('Failed to fetch users:', error);
        return [];
    }
}

export async function createUser(data: {
    email: string;
    fullName: string;
    role: string;
    organizationId: string;
}) {
    try {
        const user = await prisma.user.create({
            data: {
                email: data.email,
                fullName: data.fullName,
                role: data.role as any,
                organizationId: data.organizationId,
            },
        });
        return { success: true, user };
    } catch (error) {
        console.error('Failed to create user:', error);
        return { success: false, error: 'Failed to create user' };
    }
}

export async function updateUser(userId: string, data: {
    fullName: string;
    role: string;
}) {
    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                fullName: data.fullName,
                role: data.role as any,
            },
        });
        return { success: true, user };
    } catch (error) {
        console.error('Failed to update user:', error);
        return { success: false, error: 'Failed to update user' };
    }
}


