import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const organizationId = searchParams.get('organizationId');

        if (!organizationId) {
            return NextResponse.json(
                { error: 'Organization ID is required' },
                { status: 400 }
            );
        }

        const risks = await prisma.risk.findMany({
            where: {
                organizationId,
                status: 'OPEN' // Only count open risks
            },
            select: {
                id: true,
                likelihood: true,
                impact: true,
                level: true
            }
        });

        // Initialize 5x5 grid (1-based index for easy mapping)
        const distribution: Record<string, { count: number; riskIds: string[] }> = {};

        // Populate grid
        risks.forEach(risk => {
            const key = `${risk.likelihood}-${risk.impact}`;
            if (!distribution[key]) {
                distribution[key] = { count: 0, riskIds: [] };
            }
            distribution[key].count++;
            distribution[key].riskIds.push(risk.id);
        });

        // Calculate summary stats
        const stats = {
            total: risks.length,
            byLevel: {
                LOW: risks.filter(r => r.level === 'LOW').length,
                MEDIUM: risks.filter(r => r.level === 'MEDIUM').length,
                HIGH: risks.filter(r => r.level === 'HIGH').length,
                CRITICAL: risks.filter(r => r.level === 'CRITICAL').length,
            },
            distribution
        };

        return NextResponse.json(stats);

    } catch (error) {
        console.error('Error fetching risk stats:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
