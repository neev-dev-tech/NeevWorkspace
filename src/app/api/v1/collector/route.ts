import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/db';
import { NormalizationEngine } from '../../../../lib/normalization';
import { RulesEngine } from '../../../../lib/rules-engine';

// POST /api/v1/collector
export async function POST(request: Request) {
    try {
        // 1. Auth Check (Mock for Agent)
        const authHeader = request.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        // Ideally verify token signature or DB lookup. 
        // For simulation, accept a fixed mock token "grunt-token-123"
        if (authHeader !== 'Bearer grunt-token-123') {
            // In real world, 401. For dev simplicity, let's log and proceed or fail? 
            // Let's enforce it to ensure the scripts send it.
            return NextResponse.json({ error: 'Invalid Agent Token' }, { status: 403 });
        }

        const payload = await request.json();

        // 2. Validate Payload
        if (!payload.device_id || !payload.control || !payload.evidence_type) {
            return NextResponse.json({ error: 'Invalid payload structure' }, { status: 400 });
        }

        // 3. Normalize (Now Async)
        const normalized = await NormalizationEngine.normalize(payload);

        // 4. Find Control Context (Required for Cognitive Rules)
        // Assume single org or extract from token. 
        // For agent simulation, we'll find the primary CLIENT org.
        const org = await prisma.organization.findFirst({
            where: { type: 'CLIENT / TENANT' }
        }) || await prisma.organization.findFirst();

        if (!org) throw new Error('No organization configured');

        const control = await prisma.control.findFirst({
            where: {
                controlCode: normalized.controlId,
                organizationId: org.id
            }
        });

        // 5. Apply Rules (Async)
        // Pass control context (title/description) so AI can reason if needed
        const ruleResult = await RulesEngine.evaluate(
            normalized.controlId,
            normalized.rawParams,
            control ? {
                title: control.title,
                description: control.description
            } : undefined
        );

        // 6. Determine Final Status
        const finalStatus = ruleResult.compliant ? 'PASS' : 'FAIL';

        console.log(`[Collector] Processed ${normalized.controlId} from ${payload.device_id}: ${finalStatus}`);

        if (control) {
            // B. Create/Update Compliance Check
            await prisma.complianceCheck.create({
                data: {
                    controlId: control.id,
                    type: 'AGENT',
                    source: payload.device_id,
                    evidenceType: payload.evidence_type, // "CONFIG_STATE", etc.
                    status: finalStatus,
                    lastRunAt: new Date(payload.timestamp || Date.now())
                }
            });

            // C. Create Evidence Record (Audit Trail)
            await prisma.evidence.create({
                data: {
                    title: `Agent Evidence: ${normalized.controlId} - ${payload.device_id}`,
                    description: JSON.stringify({
                        raw: payload.data,
                        normalized: normalized,
                        rule_result: ruleResult
                    }, null, 2),
                    type: 'AGENT',
                    status: 'APPROVED', // Automated evidence auto-approved
                    organizationId: org.id,
                    controlId: control.id,
                    collectedAt: new Date(payload.timestamp || Date.now())
                }
            });
        } else {
            console.warn(`Control ${normalized.controlId} not found in DB.`);
        }

        return NextResponse.json({
            status: 'Received',
            decision: finalStatus,
            reason: ruleResult.reason
        });

    } catch (error) {
        console.error('Collector Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
