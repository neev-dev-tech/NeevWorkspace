'use server';

import { synthetic } from '@/lib/synthetic';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function runSimulation(type: 'RANSOMWARE' | 'INSIDER_THREAT' | 'AUDIT_PREP') {
    try {
        console.log(`[Simulation] Starting ${type}...`);

        // 1. Generate Scenario Events (AI)
        const events = await synthetic.scenario.generate(type);

        if (!events || events.length === 0) {
            return { success: false, error: 'Failed to generate scenario events.' };
        }

        // 2. Playback Events (Insert into DB)
        // In a real "Digital Twin", we might space these out. 
        // For this demo, we insert them immediately but preserve timestamps.

        const org = await prisma.organization.findFirst();
        if (!org) return { success: false, error: 'No organization found.' };

        for (const event of events) {
            // Create "Audit Log" for LOG/ALERT/EVIDENCE
            await prisma.auditLog.create({
                data: {
                    action: event.type,
                    entityType: 'SIMULATION',
                    entityId: event.source,
                    userId: 'system-sim',
                    userEmail: 'ai-simulator@neev.dev',
                    metadata: JSON.stringify({
                        severity: event.severity,
                        details: event.details,
                        message: event.message,
                        controlId: event.controlId,
                        scenario: type
                    }),
                    organizationId: org.id,
                    timestamp: new Date(Date.now() + (event.timestampOffset * 1000))
                }
            });

            // If it's an evidence event, also create an Evidence record
            if (event.type === 'EVIDENCE' && event.controlId) {
                const control = await prisma.control.findFirst({
                    where: { controlCode: event.controlId, organizationId: org.id }
                });

                if (control) {
                    await prisma.evidence.create({
                        data: {
                            title: `[SIM] ${event.message}`,
                            description: JSON.stringify(event.details),
                            type: 'AGENT',
                            status: 'PENDING_REVIEW', // Let AI Audio pick it up later!
                            organizationId: org.id,
                            controlId: control.id,
                            collectedAt: new Date(Date.now() + (event.timestampOffset * 1000))
                        }
                    });
                }
            }
        }

        revalidatePath('/dashboard');
        revalidatePath('/audit-logs');

        return { success: true, count: events.length };

    } catch (error) {
        console.error('Simulation Framework Error:', error);
        return { success: false, error: 'Simulation failed to run.' };
    }
}
