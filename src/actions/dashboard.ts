'use server';

import { prisma } from '@/lib/db';
import { ControlStatus } from '@/types/domain';

export async function getDashboardStats(organizationId: string) {
    console.log('ServerAction: getDashboardStats start', organizationId);
    if (!organizationId) {
        return {
            totalControls: 0,
            totalRisks: 0,
            pendingReviews: 0,
            complianceScore: 0,
            policiesScore: 0,
            evidenceScore: 0,
            testsScore: 0
        };
    }

    try {
        const [
            totalControls,
            totalRisks,
            pendingReviews,
            acceptedControls,
            totalPolicies,
            publishedPolicies
        ] = await prisma.$transaction([
            prisma.control.count({ where: { organizationId } }),
            prisma.risk.count({ where: { organizationId } }),
            prisma.control.count({
                where: {
                    organizationId,
                    status: {
                        in: [ControlStatus.EVIDENCE_SUBMITTED, ControlStatus.INTERNAL_REVIEW]
                    }
                }
            }),
            prisma.control.count({
                where: {
                    organizationId,
                    status: {
                        in: [ControlStatus.INTERNAL_APPROVED, ControlStatus.EXTERNAL_ACCEPTED]
                    }
                }
            }),
            prisma.policy.count({ where: { organizationId } }),

            prisma.policy.count({ where: { organizationId, status: 'PUBLISHED' } })
        ]);

        // Automation checks not yet implemented
        const totalAutomatedTests = 0;
        const passingAutomatedTests = 0;

        const controlsWithEvidence = await prisma.evidence.findMany({
            where: { organizationId },
            distinct: ['controlId'],
            select: { controlId: true }
        }).then(res => res.length);

        // Calculate Compliance Score
        // Formula: (Accepted Controls + Passing Tests) / (Total Controls + Total Tests) * 100
        // This gives weight to both manual controls and automated checks
        const totalItems = totalControls + totalAutomatedTests;
        const totalPassed = acceptedControls + passingAutomatedTests;

        const complianceScore = totalItems > 0 ? Math.round((totalPassed / totalItems) * 100) : 0;

        // Breakdown percentages
        const policiesScore = totalPolicies > 0 ? Math.round((publishedPolicies / totalPolicies) * 100) : 0;
        const evidenceScore = totalControls > 0 ? Math.round((controlsWithEvidence / totalControls) * 100) : 0;
        const testsScore = totalAutomatedTests > 0 ? Math.round((passingAutomatedTests / totalAutomatedTests) * 100) : 0;

        return {
            totalControls,
            totalRisks,
            pendingReviews,
            complianceScore,
            policiesScore,
            evidenceScore,
            testsScore
        };
    } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
        return {
            totalControls: 0,
            totalRisks: 0,
            pendingReviews: 0,
            complianceScore: 0,
            policiesScore: 0,
            evidenceScore: 0,
            testsScore: 0
        };
    }
}

export async function getPendingTasks(organizationId: string) {
    if (!organizationId) return { policies: [], evidence: [], tests: [] };

    try {
        const [policies, evidence] = await prisma.$transaction([

            prisma.policy.findMany({
                where: { organizationId, status: { not: 'PUBLISHED' } },
                take: 5,
                orderBy: { updatedAt: 'desc' },
                select: { id: true, name: true, status: true, version: true }
            }),

            prisma.evidenceTask.findMany({
                where: { organizationId, status: { in: ['PENDING', 'REJECTED'] } },
                take: 5,
                orderBy: { dueDate: 'asc' },
                select: { id: true, title: true, status: true, dueDate: true }
            })
        ]);

        return { policies, evidence, tests: [] };
    } catch (error) {
        console.error('Failed to fetch pending tasks:', error);
        return { policies: [], evidence: [], tests: [] };
    }
}

export async function getRecentActivity(organizationId: string) {
    if (!organizationId) return [];

    try {
        // Fetch real activities from AuditLog
        const logs = await prisma.auditLog.findMany({
            where: { organizationId },
            take: 10,
            orderBy: { timestamp: 'desc' },
            select: {
                id: true,
                userEmail: true,
                action: true,
                entityId: true,
                timestamp: true,
                metadata: true
            }
        });

        // Map real logs to the UI format
        return logs.map(log => {
            // Try to parse metadata for a friendly target name if available
            let target = log.entityId;
            try {
                if (log.metadata) {
                    const meta = JSON.parse(log.metadata);
                    if (meta.targetName) target = meta.targetName;
                }
            } catch { }

            // Create a relative time string (simple approximation)
            const now = new Date();
            const diffMs = now.getTime() - new Date(log.timestamp).getTime();
            const diffMins = Math.round(diffMs / 60000);
            const diffHours = Math.round(diffMs / 3600000);
            let timeStr = 'Just now';
            if (diffMins > 0) timeStr = `${diffMins} mins ago`;
            if (diffHours >= 1) timeStr = `${diffHours} hours ago`;
            if (diffHours > 24) timeStr = `${Math.floor(diffHours / 24)} days ago`;

            return {
                id: log.id,
                user: log.userEmail.split('@')[0], // Simple username from email
                action: log.action.replace(/_/g, ' ').toLowerCase(), // e.g. "EVIDENCE_UPLOADED" -> "evidence uploaded"
                target: target,
                time: timeStr
            };
        });
    } catch (error) {
        console.error('Failed to fetch activity:', error);
        return [];
    }
}

export async function getRiskOverview(organizationId: string) {
    if (!organizationId) return { critical: 0, high: 0, medium: 0, low: 0 };

    try {
        const risks = await prisma.risk.findMany({
            where: { organizationId },
            select: { likelihood: true, impact: true }
        });

        let critical = 0, high = 0, medium = 0, low = 0;

        risks.forEach(r => {
            const score = r.likelihood * r.impact;
            if (score >= 15) critical++;
            else if (score >= 10) high++;
            else if (score >= 5) medium++;
            else low++;
        });

        return { critical, high, medium, low };
    } catch {
        return { critical: 0, high: 0, medium: 0, low: 0 };
    }
}
