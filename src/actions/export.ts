'use server';

import { prisma } from '@/lib/db';

export async function getAuditExportData(organizationId: string) {
    if (!organizationId) {
        return { success: false, error: 'Organization ID is required' };
    }

    try {
        // 1. Fetch Policies
        // @ts-ignore
        const policies = await prisma.policy.findMany({
            where: { organizationId },
            include: { createdBy: true, approvedBy: true }
        });

        // 2. Fetch Controls
        const controls = await prisma.control.findMany({
            where: { organizationId },
            include: { owner: true }
        });

        // 3. Fetch Evidence (including related task and upload user)
        // @ts-ignore
        const evidence = await prisma.evidence.findMany({
            where: { organizationId },
            include: { task: true, uploadedBy: true }
        });

        // 4. Fetch Audit Logs
        const auditLogs = await prisma.auditLog.findMany({
            where: { organizationId },
            orderBy: { timestamp: 'desc' },
            take: 1000 // Limit to last 1000 logs for performance
        });

        // 5. Fetch Risks
        const risks = await prisma.risk.findMany({
            where: { organizationId }
        });

        return {
            success: true,
            data: {
                // @ts-ignore
                policies: policies.map(p => ({
                    Title: p.name,
                    Version: p.version,
                    Status: p.status,
                    CreatedBy: p.createdBy?.email || 'System',
                    ApprovedBy: p.approvedBy?.email || '-',
                    LastUpdated: p.updatedAt.toISOString()
                })),
                // @ts-ignore
                controls: controls.map(c => ({
                    Code: c.controlCode || '-',
                    Title: c.title,
                    Description: c.description,
                    Status: c.status || 'DRAFT',
                    Owner: c.owner?.email || 'Unassigned'
                })),
                // @ts-ignore
                evidence: evidence.map(e => ({
                    Title: e.title,
                    FileName: e.fileName,
                    FileSize: e.fileSize,
                    Hash: e.fileHash,
                    TaskTitle: e.task?.title || 'General Upload',
                    UploadedBy: e.uploadedBy?.email || 'Unknown',
                    UploadedAt: e.createdAt.toISOString()
                })),
                auditLogs: auditLogs.map(l => ({
                    Timestamp: l.timestamp.toISOString(),
                    Action: l.action,
                    User: l.userEmail,
                    EntityType: l.entityType,
                    EntityID: l.entityId,
                    Metadata: l.metadata
                })),
                // @ts-ignore
                risks: risks.map(r => ({
                    ID: r.id,
                    Description: r.description,
                    Likelihood: r.likelihood,
                    Impact: r.impact,
                    Level: r.likelihood * r.impact,
                    Status: r.status,
                    Category: r.category
                }))
            }
        };

    } catch (error: any) {
        console.error('Export error:', error);
        return { success: false, error: `Export failed: ${error.message}` };
    }
}
