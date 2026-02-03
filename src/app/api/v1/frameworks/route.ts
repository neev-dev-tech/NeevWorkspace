import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/frameworks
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

        const frameworks = await prisma.framework.findMany({
            where: {
                organizationId: user.organizationId
            },
            include: {
                _count: {
                    select: { frameworkControls: true }
                }
            }
        });

        // Format for API spec
        const data = frameworks.map(fw => ({
            id: fw.id,
            name: fw.name,
            version: fw.version,
            description: fw.description,
            control_count: fw._count.frameworkControls,
            // In a real implementation, we would calculate this dynamically
            progress: 0
        }));

        return NextResponse.json({ data });

    } catch (error) {
        console.error('Fetch frameworks error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
