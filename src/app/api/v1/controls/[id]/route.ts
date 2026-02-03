import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/controls/[id]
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

        const control = await prisma.control.findFirst({
            where: {
                id,
                organizationId: user.organizationId
            },
            include: {
                frameworkMappings: {
                    include: {
                        frameworkControl: {
                            include: {
                                framework: true
                            }
                        }
                    }
                },
                policies: {
                    include: {
                        policy: true
                    }
                },
                risks: {
                    include: {
                        risk: true
                    }
                }
            }
        });

        if (!control) {
            return NextResponse.json({ error: 'Control not found' }, { status: 404 });
        }

        return NextResponse.json({ data: control });

    } catch (error) {
        console.error('Fetch control detail error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
