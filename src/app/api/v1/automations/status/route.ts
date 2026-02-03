import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/automations/status
export async function GET() {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);

        const stats = await prisma.complianceCheck.groupBy({
            by: ['status'],
            where: {
                control: {
                    organizationId: user.organizationId
                }
            },
            _count: {
                id: true
            }
        });

        // Format: { pass: 10, fail: 2, error: 0 }
        const formatted = {
            pass: stats.find(s => s.status === 'PASS')?._count.id || 0,
            fail: stats.find(s => s.status === 'FAIL')?._count.id || 0,
            error: stats.find(s => s.status === 'ERROR')?._count.id || 0,
            total: stats.reduce((acc, curr) => acc + curr._count.id, 0)
        };

        return NextResponse.json({ data: formatted });

    } catch (error) {
        console.error('Fetch automation status error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
