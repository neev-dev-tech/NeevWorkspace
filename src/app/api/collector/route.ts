import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
    try {
        // 1. Basic Auth Validation (Simulation)
        // In prod, check 'x-api-key' header against Organization.apiKeys
        const apiKey = req.headers.get('x-api-key');
        if (!apiKey) {
            return NextResponse.json({ success: false, error: 'Missing API Key' }, { status: 401 });
        }

        // Simulate looking up org by key
        // For prototype, we'll just grab the first org or expect a hardcoded key
        const org = await prisma.organization.findFirst();
        if (!org) {
            return NextResponse.json({ success: false, error: 'Invalid Organization' }, { status: 401 });
        }

        const body = await req.json();
        const { source, dataType, content, timestamp } = body;

        if (!source || !content) {
            return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }

        // 2. Store the Event
        // We can store this as an AuditLog or a new "collected_events" table.
        // Using AuditLog for simplicity in this prototype.
        const log = await prisma.auditLog.create({
            data: {
                action: `COLLECTOR_INGEST:${dataType || 'GENERIC'}`,
                entityType: 'EXTERNAL_SOURCE',
                entityId: source,
                userId: 'system-collector',
                userEmail: 'collector@system.local',
                organizationId: org.id,
                metadata: JSON.stringify({ content, timestamp }),
            },
        });

        return NextResponse.json({ success: true, id: log.id });

    } catch (error) {
        console.error('Collector Error:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
