import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// Helper to get auth user
async function getUser() {
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('auth-user');
    if (!userCookie) return null;
    return JSON.parse(userCookie.value);
}

// GET /api/v1/policies/[id]/history
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        if (!user || !user.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const history = await prisma.policyHistory.findMany({
            where: { policyId: id },
            orderBy: { changedAt: 'desc' },
            include: {
                editor: {
                    select: { fullName: true, email: true }
                }
            }
        });

        return NextResponse.json({ data: history });

    } catch (error) {
        console.error('Fetch policy history error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
