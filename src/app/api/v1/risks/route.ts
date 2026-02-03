import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { RiskSchema } from '@/lib/schemas';

// GET /api/v1/risks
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

        const risks = await prisma.risk.findMany({
            where: {
                organizationId: user.organizationId
            },
            include: {
                mitigatingControls: {
                    select: {
                        controlId: true // Just ID for API
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Format
        const data = risks.map(r => ({
            id: r.id,
            title: r.title,
            description: r.description,
            likelihood: r.likelihood,
            impact: r.impact,
            risk_score: r.riskScore,
            status: r.status,
            owner_id: r.owner,
            control_ids: r.mitigatingControls.map(c => c.controlId)
        }));

        return NextResponse.json({ data });

    } catch (error) {
        console.error('Fetch risks error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/v1/risks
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

        // Zod Validation
        const result = RiskSchema.safeParse(json);
        if (!result.success) {
            return NextResponse.json({
                error: 'Validation Failed',
                details: result.error.flatten()
            }, { status: 400 });
        }

        const body = result.data;
        const riskScore = body.likelihood * body.impact;

        const risk = await prisma.risk.create({
            data: {
                title: body.title,
                description: body.description || '',
                category: body.category,
                likelihood: body.likelihood,
                impact: body.impact,
                riskScore: riskScore,
                owner: body.owner_id || user.id, // Fallback to creator
                organizationId: user.organizationId,
                status: body.status
            }
        });

        return NextResponse.json({ data: risk }, { status: 201 });

    } catch (error) {
        console.error('Create risk error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
