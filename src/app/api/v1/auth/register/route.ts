import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, fullName, organizationName } = body;

        if (!email || !fullName || !organizationName) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User already exists' },
                { status: 409 }
            );
        }

        // Create Organization and User transactionally
        const result = await prisma.$transaction(async (tx) => {
            // Create Organization
            const org = await tx.organization.create({
                data: {
                    name: organizationName,
                    type: 'TRIAL', // Default type
                }
            });

            // Create User
            const user = await tx.user.create({
                data: {
                    email,
                    fullName,
                    role: 'ADMIN', // Default to ADMIN for first user
                    organizationId: org.id
                }
            });

            return { user, org };
        });

        const userData = {
            id: result.user.id,
            email: result.user.email,
            fullName: result.user.fullName,
            role: result.user.role,
            organizationId: result.user.organizationId,
        };

        const cookieStore = await cookies();

        // MVP: Simple "authenticated" token
        cookieStore.set('auth-token', 'authenticated', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        // Store user info
        cookieStore.set('auth-user', JSON.stringify(userData), {
            httpOnly: false,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return NextResponse.json({
            data: {
                user: userData,
                access_token: 'mvp-token-placeholder',
                token_type: 'Bearer'
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
