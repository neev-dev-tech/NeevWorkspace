import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AuditService } from '@/lib/audit';
import { cookies } from 'next/headers';
import { signJWT } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email } = body;

        if (!email) {
            return NextResponse.json(
                { error: 'Email is required' },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email },
            include: { organization: true }
        });

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        const userData = {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            organizationId: user.organizationId,
        };

        const token = await signJWT({
            sub: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId
        });

        const cookieStore = await cookies();

        // 1. Set JWT Cookie (HttpOnly)
        cookieStore.set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        // 2. Store user info (Accessible to client)
        cookieStore.set('auth-user', JSON.stringify(userData), {
            httpOnly: false,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        await AuditService.log({
            action: 'USER_LOGIN',
            entityType: 'USER',
            entityId: user.id,
            userId: user.id,
            userEmail: user.email,
            organizationId: user.organizationId,
            metadata: { method: 'jwt-auth' }
        });

        return NextResponse.json({
            data: {
                user: userData,
                access_token: token,
                token_type: 'Bearer'
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
