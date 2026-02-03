import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AuditService } from '@/lib/audit';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: policyId } = await params;

        const authToken = request.cookies.get('auth-token')?.value;
        if (!authToken) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { verifyJWT } = await import('@/lib/auth');
        const payload = await verifyJWT(authToken);

        if (!payload || !payload.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = payload.userId as string;
        // In previous context we assumed organizationId is in payload
        const organizationId = payload.organizationId as string;

        // Check if already acknowledged
        const existing = await prisma.policyAttestation.findFirst({
            where: {
                policyId: policyId,
                userId: userId
            }
        });

        if (existing) {
            return NextResponse.json({ message: 'Already acknowledged' }, { status: 200 });
        }

        // Create Attestation
        const attestation = await prisma.policyAttestation.create({
            data: {
                policyId: policyId,
                userId: userId,
                status: 'ACKNOWLEDGED',
                attestedAt: new Date()
            }
        });

        // Audit Log
        if (organizationId) {
            await AuditService.log({
                action: 'POLICY_ACKNOWLEDGED',
                entityType: 'POLICY',
                entityId: policyId,
                userId: userId,
                userEmail: payload.email as string || 'unknown',
                organizationId: organizationId,
                metadata: { attestationId: attestation.id }
            });
        }

        return NextResponse.json({ success: true, data: attestation });

    } catch (error) {
        console.error('Error acknowledging policy:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
