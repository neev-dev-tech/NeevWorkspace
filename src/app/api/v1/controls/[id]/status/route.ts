import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/controls/[id]/status
export async function GET(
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

        // Fetch control with latest compliance check
        const control = await prisma.control.findFirst({
            where: {
                id,
                organizationId: user.organizationId
            },
            include: {
                complianceChecks: {
                    orderBy: {
                        lastRunAt: 'desc'
                    },
                    take: 1
                }
            }
        });

        if (!control) {
            return NextResponse.json({ error: 'Control not found' }, { status: 404 });
        }

        const check = control.complianceChecks[0];

        return NextResponse.json({
            data: {
                status: check ? check.status : control.status, // Use automated status if available, else manual
                last_checked: check?.lastRunAt || null,
                automation: control.automationPossible
            }
        });

    } catch (error) {
        console.error('Fetch control status error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
