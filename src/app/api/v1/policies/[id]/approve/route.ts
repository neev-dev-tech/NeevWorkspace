import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// POST /api/v1/policies/[id]/approve
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);

        const policy = await prisma.policy.findUnique({
            where: { id }
        });

        if (!policy) {
            return NextResponse.json({ error: 'Policy not found' }, { status: 404 });
        }

        // Segregation of Duties
        if (policy.createdById === user.id) {
            return NextResponse.json({ error: 'SoD Violation: Creator cannot approve their own policy.' }, { status: 403 });
        }

        const updatedPolicy = await prisma.policy.update({
            where: { id },
            data: {
                status: 'APPROVED',
                approvedById: user.id
            }
        });

        return NextResponse.json({ data: updatedPolicy });

    } catch (error) {
        console.error('Approve policy error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
