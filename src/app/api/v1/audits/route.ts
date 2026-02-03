import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/audits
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

        const audits = await prisma.audit.findMany({
            where: {
                organizationId: user.organizationId
            },
            include: {
                framework: {
                    select: { name: true }
                },
                _count: {
                    select: { evidence: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const data = audits.map(a => ({
            id: a.id,
            title: a.title,
            framework: a.framework.name,
            auditor: a.auditorName,
            status: a.status,
            period_start: a.startDate,
            period_end: a.endDate,
            evidence_count: a._count.evidence
        }));

        return NextResponse.json({ data });

    } catch (error) {
        console.error('Fetch audits error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/v1/audits
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);

        const body = await request.json();
        const { title, framework_id, auditor_name, start_date, end_date } = body;

        if (!title || !framework_id) {
            return NextResponse.json({ error: 'Title and Framework ID required' }, { status: 400 });
        }

        const audit = await prisma.audit.create({
            data: {
                title,
                frameworkId: framework_id,
                auditorName: auditor_name,
                startDate: start_date ? new Date(start_date) : null,
                endDate: end_date ? new Date(end_date) : null,
                organizationId: user.organizationId,
                status: 'PLANNED'
            }
        });

        return NextResponse.json({ data: audit }, { status: 201 });

    } catch (error) {
        console.error('Create audit error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
