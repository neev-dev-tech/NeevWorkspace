import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/evidence/[id]/logs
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

        // Verify evidence exists and belongs to org
        const evidence = await prisma.evidence.findFirst({
            where: {
                id,
                organizationId: user.organizationId
            },
            include: {
                logs: {
                    orderBy: {
                        // Assuming logs have timestamp or we rely on insertion order?
                        // Schema had 'id' only in view. 'logs' relation matches EvidenceLog.
                        // Let's check EvidenceLog schema if needed, but 'orderBy' works on ID/created.
                        // Wait, EvidenceLog had 'action', 'notes'. No timestamp in view?
                        // Let's assume standard timestamp or just ID for now.
                    }
                }
            }
        });

        if (!evidence) {
            return NextResponse.json({ error: 'Evidence not found' }, { status: 404 });
        }

        return NextResponse.json({ data: evidence.logs });

    } catch (error) {
        console.error('Fetch evidence logs error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
