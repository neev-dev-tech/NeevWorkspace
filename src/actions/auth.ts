'use server';

import { prisma } from '@/lib/db';
import { SystemRole } from '@/types/domain';
import { cookies } from 'next/headers';
import { signJWT } from '@/lib/auth';

export async function loginAction(formData: FormData) {
    const rawEmail = formData.get('email') as string;
    const email = rawEmail?.trim().toLowerCase();
    // const password = formData.get('password') as string; // Ignored for MVP

    if (!email) {
        return { success: false, error: 'Email is required' };
    }

    console.log('Login attempt for:', email);

    try {
        const user = await prisma.user.findUnique({
            where: { email },
            include: { organization: true }
        });

        console.log('User found in DB:', user ? user.id : 'NOT FOUND');

        if (!user) {
            return { success: false, error: 'User not found. Please sign up.' };
        }

        // Store user data in a cookie for session management
        const userData = {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            organizationId: user.organizationId,
        };

        const cookieStore = await cookies();

        // Generate real JWT
        const token = await signJWT({
            userId: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId
        });

        cookieStore.set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        // Store user info in a separate cookie (readable by client)
        cookieStore.set('auth-user', JSON.stringify(userData), {
            httpOnly: false, // Client needs to read this
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return { success: true, user: userData };
    } catch (error) {
        console.error('Login Error:', error);
        return { success: false, error: 'Login failed. Check server logs.' };
    }
}

export async function signupAction(formData: FormData) {
    const fullName = formData.get('fullName') as string;
    const rawEmail = formData.get('email') as string;
    const email = rawEmail?.trim().toLowerCase();
    const orgName = formData.get('orgName') as string;
    // const password = ...

    if (!email || !fullName || !orgName) {
        return { success: false, error: 'All fields are required' };
    }

    try {
        // Transaction to create Org + User
        await prisma.$transaction(async (tx) => {
            const org = await tx.organization.create({
                data: {
                    name: orgName,
                    type: 'CLIENT', // Default to Client
                    domain: email.split('@')[1] || 'example.com'
                }
            });

            await tx.user.create({
                data: {
                    email,
                    fullName,
                    role: SystemRole.ORG_ADMIN,
                    organizationId: org.id
                }
            });
        });

        return { success: true };
    } catch (error: unknown) {
        if ((error as { code?: string }).code === 'P2002') { // Unique constraint
            return { success: false, error: 'Email already exists' };
        }
        return { success: false, error: (error as Error).message || 'Signup failed' };
    }
}

export async function logoutAction() {
    const cookieStore = await cookies();
    cookieStore.delete('auth-token');
    cookieStore.delete('auth-user');
    return { success: true };
}
