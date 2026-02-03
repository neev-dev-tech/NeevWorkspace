import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/frameworks/[id]/controls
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
        if (!user.organizationId) {
            return NextResponse.json({ error: 'Organization context required' }, { status: 400 });
        }

        // Verify framework exists and belongs to org (or is standard?)
        // Standard frameworks might not have orgId? 
        // Schema says Framework has organizationId. 
        // Assuming standard frameworks are seeded with an orgId or we blindly query. 
        // Let's just query with frameworkId and verify matches.

        const controls = await prisma.control.findMany({
            where: {
                organizationId: user.organizationId,
                frameworkMappings: {
                    some: {
                        frameworkControl: {
                            frameworkId: id
                        }
                    }
                }
            },
            include: {
                frameworkMappings: {
                    include: {
                        frameworkControl: true
                    }
                }
            }
        });

        const data = controls.map(c => ({
            id: c.id,
            control_code: c.controlCode,
            title: c.title,
            description: c.description,
            status: c.status,
            automation_possible: c.automationPossible,
            // Map the framework-specific code (e.g. SOC2 CC1.1)
            framework_code: c.frameworkMappings.find(m => m.frameworkControl.frameworkId === id)?.frameworkControl.code
        }));

        return NextResponse.json({ data });

    } catch (error) {
        console.error('Fetch framework controls error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
