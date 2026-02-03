import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// POST /api/v1/risks/[id]/mitigate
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

        const body = await request.json();
        const { resolution_notes } = body;

        const risk = await prisma.risk.findUnique({
            where: { id }
        });

        if (!risk) {
            return NextResponse.json({ error: 'Risk not found' }, { status: 404 });
        }

        const updatedRisk = await prisma.risk.update({
            where: { id },
            data: {
                status: 'MITIGATED',
                // Assuming description gets appended or a separate node field exists?
                // Schema has 'description' only. Let's append note to description for MVP or assume client handles it.
                // Or better, if we had comments/mitigation plan tables.
                // For now, simple update.
                description: resolution_notes ? `${risk.description}\n\n[Mitigation Note]: ${resolution_notes}` : risk.description
            }
        });

        return NextResponse.json({ data: updatedRisk });

    } catch (error) {
        console.error('Mitigate risk error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
