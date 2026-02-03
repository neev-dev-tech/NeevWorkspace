import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { AuditService } from '@/lib/audit';

// Helper to get auth user
async function getUser() {
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('auth-user');
    if (!userCookie) return null;
    return JSON.parse(userCookie.value);
}

// GET /api/v1/policies/[id]
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        if (!user || !user.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const policy = await prisma.policy.findUnique({
            where: { id, organizationId: user.organizationId }
        });

        if (!policy) {
            return NextResponse.json({ error: 'Policy not found' }, { status: 404 });
        }

        return NextResponse.json({ data: policy });

    } catch (error) {
        console.error('Fetch policy error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT /api/v1/policies/[id]
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        if (!user || !user.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { name, content, version, status, changeReason } = body;

        const existingPolicy = await prisma.policy.findUnique({
            where: { id, organizationId: user.organizationId }
        });

        if (!existingPolicy) {
            return NextResponse.json({ error: 'Policy not found' }, { status: 404 });
        }

        // Logic: if version or content changed, create history
        const shouldSnapshot = (version && version !== existingPolicy.version) ||
            (content && content !== existingPolicy.content);

        await prisma.$transaction(async (tx) => {
            if (shouldSnapshot) {
                await tx.policyHistory.create({
                    data: {
                        policyId: id,
                        version: existingPolicy.version, // Archive OLD version
                        content: existingPolicy.content,
                        changedBy: user.id,
                        changeReason: changeReason || 'Update'
                    }
                });
            }

            await tx.policy.update({
                where: { id },
                data: {
                    name,
                    content,
                    version,
                    status
                }
            });
        });

        await AuditService.log({
            action: 'POLICY_UPDATED',
            entityType: 'POLICY',
            entityId: id,
            userId: user.id,
            userEmail: user.email,
            organizationId: user.organizationId,
            metadata: { version, diff: shouldSnapshot ? 'Version Changed' : 'Minor metadata update' }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Update policy error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE /api/v1/policies/[id]
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        if (!user || !user.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        await prisma.policy.delete({
            where: { id, organizationId: user.organizationId }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Delete policy error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
