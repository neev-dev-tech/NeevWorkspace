'use server';

import { prisma } from '@/lib/db';

export async function getControlDetails(controlId: string, organizationId: string) {
    try {
        const control = await prisma.control.findFirst({
            where: {
                id: controlId
            },
            include: {
                owner: { select: { fullName: true } },
                evidence: {
                    include: { uploadedBy: { select: { fullName: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                reviewComments: {
                    include: { user: { select: { fullName: true, role: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                assets: {
                    include: { asset: true }
                },
                policies: {
                    include: { policy: true }
                },
                risks: {
                    include: { risk: true }
                },
                automationChecks: {
                    orderBy: { lastCheckedAt: 'desc' }
                },
                complianceChecks: {
                    orderBy: { lastRunAt: 'desc' }
                }
            }
        });

        // Security check: ensure org matches
        if (control && control.organizationId !== organizationId) {
            // In a real app we'd throw distinct errors or return null
            // But Auditors might need access across orgs if assigned? 
            // For now, strict check.
            return null;
        }

        return control;
    } catch (error) {
        console.error('Failed to fetch control details:', error);
        return null;
    }
}
