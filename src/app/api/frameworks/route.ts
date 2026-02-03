import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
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

        const frameworks = await prisma.framework.findMany({
            where: { organizationId },
            include: {
                frameworkControls: true,
                complianceScores: {
                    orderBy: {
                        calculatedAt: 'desc'
                    },
                    take: 1
                }
            }
        });

        // Calculate progress for each framework
        const frameworksWithProgress = frameworks.map(fw => ({
            id: fw.id,
            name: fw.name,
            version: fw.version,
            controlCount: fw.frameworkControls.length,
            progress: fw.complianceScores[0]?.score || 0
        }));

        return NextResponse.json({ frameworks: frameworksWithProgress });
    } catch (error) {
        console.error('Failed to fetch frameworks:', error);
        return NextResponse.json({ frameworks: [] }, { status: 500 });
    }
}
