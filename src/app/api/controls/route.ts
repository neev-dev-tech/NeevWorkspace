import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user')?.value;

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie);
        const organizationId = user.organizationId;

        if (!organizationId) {
            return NextResponse.json({ error: 'Organization ID missing' }, { status: 400 });
        }

        const controls = await prisma.control.findMany({
            where: { organizationId },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                controlCode: true,
                title: true,
                status: true,
            }
        });
        return NextResponse.json({ controls });
    } catch (e: unknown) {
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Unknown error' }, { status: 500 });
    }
}
