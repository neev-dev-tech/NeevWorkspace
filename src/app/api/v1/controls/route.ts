import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { ControlSchema } from '@/lib/schemas';

// GET /api/v1/controls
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

        const controls = await prisma.control.findMany({
            where: {
                organizationId: user.organizationId
            },
            orderBy: {
                controlCode: 'asc'
            }
        });

        return NextResponse.json({ data: controls });

    } catch (error) {
        console.error('Fetch controls error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
// POST /api/v1/controls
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

        const json = await request.json();
        const result = ControlSchema.safeParse(json);

        if (!result.success) {
            return NextResponse.json({
                error: 'Validation Failed',
                details: result.error.flatten()
            }, { status: 400 });
        }

        const body = result.data;

        // Check uniqueness
        const existing = await prisma.control.findFirst({
            where: {
                controlCode: body.controlCode,
                organizationId: user.organizationId
            }
        });

        if (existing) {
            return NextResponse.json({ error: 'Control Code already exists' }, { status: 409 });
        }

        const control = await prisma.control.create({
            data: {
                controlCode: body.controlCode,
                title: body.title,
                description: body.description,
                category: body.category,
                status: body.status,
                organizationId: user.organizationId,
                ownerId: body.ownerId || user.id, // Fallback to creator
                automationPossible: body.automationPossible,
                automationLevel: body.automationLevel
            }
        });

        return NextResponse.json({ data: control }, { status: 201 });

    } catch (error) {
        console.error('Create control error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
