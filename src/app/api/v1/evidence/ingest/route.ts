import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import crypto from 'node:crypto';
import { AuditService } from '@/lib/audit';

// POST /api/v1/evidence/ingest
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        // Allow API Token auth in future, for now rely on cookie or assume internal/agent uses a different auth mechanism
        // For this MVP step, we'll enforce cookie auth but note that Agents usually use API Keys.
        // Assuming the "Agent" is running in a context where it can authenticate or we skip auth for localhost demo?
        // Let's stick to cookie/user auth to be safe, or check for a special header.
        if (!userCookie) {
            // For real agents, check 'Authorization: Bearer <api-key>'
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);

        const body = await request.json();
        const { control_id, source, result, evidence_data } = body; // control_id can be UUID or Code (e.g. IAM-05)

        if (!control_id || !result) {
            return NextResponse.json({ error: 'Control ID and Result required' }, { status: 400 });
        }

        // Find Control (by ID or Code)
        const control = await prisma.control.findFirst({
            where: {
                organizationId: user.organizationId,
                OR: [
                    { id: control_id },
                    { controlCode: control_id }
                ]
            }
        });

        if (!control) {
            return NextResponse.json({ error: 'Control not found' }, { status: 404 });
        }

        // Create or Update ComplianceCheck (Automation)
        const check = await prisma.complianceCheck.create({
            data: {
                controlId: control.id,
                type: 'AGENT',
                source: source || 'External Agent',
                evidenceType: 'Automated Check',
                status: result.toUpperCase() === 'PASS' ? 'PASS' : 'FAIL', // Map to enum
                lastRunAt: new Date(),
                // logs: ...
            }
        });

        // Optionally create an Evidence record if full payload provided
        if (evidence_data) {
            const dataString = JSON.stringify(evidence_data);
            const fileHash = crypto.createHash('sha256').update(dataString).digest('hex');

            const evidence = await prisma.evidence.create({
                data: {
                    title: `Automated Check from ${source}`,
                    type: 'AGENT',
                    description: dataString,
                    status: 'APPROVED', // Automated evidence is auto-approved usually?
                    organizationId: user.organizationId,
                    controlId: control.id,
                    fileHash: fileHash, // Stores SHA-256 hash for integrity
                }
            });

            await AuditService.log({
                action: 'EVIDENCE_INGESTED',
                entityType: 'EVIDENCE',
                entityId: evidence.id,
                userId: user.id || 'system-agent',
                userEmail: user.email || 'agent@internal',
                organizationId: user.organizationId,
                metadata: { source, controlId: control.id, hash: fileHash }
            });
        }

        return NextResponse.json({ data: { status: 'Ingested', check_id: check.id } });

    } catch (error) {
        console.error('Evidence ingest error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
