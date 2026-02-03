import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/policies
export async function GET() {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);
        if (!user.organizationId) {
            return NextResponse.json({ error: 'Organization context required' }, { status: 400 });
        }

        const policies = await prisma.policy.findMany({
            where: {
                organizationId: user.organizationId
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json({ data: policies });

    } catch (error) {
        console.error('Fetch policies error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/v1/policies
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);
        if (!user.organizationId) {
            return NextResponse.json({ error: 'Organization context required' }, { status: 400 });
        }

        const body = await request.json();
        const { title, content, version, status } = body;

        if (!title) {
            return NextResponse.json({ error: 'Title required' }, { status: 400 });
        }

        const policy = await prisma.policy.create({
            data: {
                name: title,
                content,
                version: version || '1.0',
                status: status || 'DRAFT',
                organizationId: user.organizationId,
                createdById: user.id
            }
        });

        return NextResponse.json({ data: policy }, { status: 201 });

    } catch (error) {
        console.error('Create policy error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
