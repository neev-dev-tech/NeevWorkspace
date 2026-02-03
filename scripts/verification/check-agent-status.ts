// @ts-nocheck
import { prisma } from '../../src/lib/db';

async function main() {
    console.log('--- Agent Verification Check ---');

    // 1. Check Compliance Checks
    const checks = await prisma.complianceCheck.findMany({
        where: { type: 'AGENT' },
        orderBy: { lastRunAt: 'desc' },
        take: 5
    });

    console.log(`Found ${checks.length} Agent Checks:`);
    checks.forEach(c => {
        console.log(`- [${c.status}] ${c.source}: ${c.evidenceType}`);
    });

    // 2. Check Evidence
    const evidences = await prisma.evidence.findMany({
        where: { type: 'AGENT' },
        orderBy: { collectedAt: 'desc' },
        take: 5
    });

    console.log(`Found ${evidences.length} Agent Evidence Records:`);
    evidences.forEach(e => {
        console.log(`- ${e.title} (ID: ${e.id})`);
    });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
