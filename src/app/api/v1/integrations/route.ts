import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/integrations/status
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

        const integrations = await prisma.integration.findMany({
            where: {
                organizationId: user.organizationId
            },
            include: {
                _count: {
                    select: { automationChecks: true }
                }
            }
        });

        const data = integrations.map(int => ({
            id: int.id,
            name: int.name,
            provider: int.provider, // AWS, AZURE, etc.
            status: int.status, // CONNECTED, DISCONNECTED
            last_sync: int.lastSyncAt,
            active_checks: int._count.automationChecks
        }));

        return NextResponse.json({ data });

    } catch (error) {
        console.error('Fetch integrations error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/v1/integrations/connect
// Mock connection endpoint
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const user = JSON.parse(userCookie.value);

        const body = await request.json();
        const { provider, name, config } = body; // Simplified config handling

        // Check if exists
        let integration = await prisma.integration.findFirst({
            where: {
                organizationId: user.organizationId,
                provider: provider,
                name: name
            }
        });

        if (integration) {
            // Update
            integration = await prisma.integration.update({
                where: { id: integration.id },
                data: {
                    status: 'CONNECTED',
                    lastSyncAt: new Date(),
                    config: JSON.stringify(config || {}) // Mock storage
                }
            });
        } else {
            // Create
            integration = await prisma.integration.create({
                data: {
                    organizationId: user.organizationId,
                    name: name || `${provider} Integration`,
                    provider: provider,
                    type: 'API',
                    status: 'CONNECTED',
                    lastSyncAt: new Date(),
                    config: JSON.stringify(config || {})
                }
            });
        }

        return NextResponse.json({ data: { status: 'Connected', integration_id: integration.id } });

    } catch (error) {
        console.error('Connect integration error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
