import { prisma } from '../src/lib/db';

async function main() {
    console.log('🔍 Verifying Policy & Automation Links...');

    const org = await prisma.organization.findFirst();
    if (!org) return;

    // Check GOV-01 for Policy Link
    const gov01 = await prisma.control.findFirst({
        where: { organizationId: org.id, controlCode: 'GOV-01' },
        include: { policies: { include: { policy: true } }, complianceChecks: true }
    });

    if (gov01) {
        console.log(`\nControl: ${gov01.controlCode} (${gov01.title})`);
        // console.log(`  Automation Status: ${gov01.automationStatus}`);
        // console.log(`  Compliance Score: ${gov01.complianceScore}`);
        console.log(`  Linked Policies: ${gov01.policies.length}`);
        gov01.policies.forEach(p => console.log(`    - ${p.policy.name} (${p.policy.status})`));
    } else {
        console.error('❌ GOV-01 not found');
    }

    // Check IAM-02 for Automation
    const iam02 = await prisma.control.findFirst({
        where: { organizationId: org.id, controlCode: 'IAM-02' },
        include: { policies: { include: { policy: true } }, complianceChecks: true }
    });

    if (iam02) {
        console.log(`\nControl: ${iam02.controlCode} (${iam02.title})`);
        // console.log(`  Automation Status: ${iam02.automationStatus}`);
        // console.log(`  Compliance Score: ${iam02.complianceScore}`);
        console.log(`  Compliance Checks: ${iam02.complianceChecks.length}`);
        iam02.complianceChecks.forEach(c => console.log(`    - ${c.source}: ${c.status}`));
        console.log(`  Linked Policies: ${iam02.policies.length}`);
        iam02.policies.forEach(p => console.log(`    - ${p.policy.name}`));
    } else {
        console.error('❌ IAM-02 not found');
    }

    // Check Asset Management Policy
    const ast01 = await prisma.control.findFirst({
        where: { organizationId: org.id, controlCode: 'AST-01' },
        include: { policies: { include: { policy: true } } }
    });

    if (ast01) {
        console.log(`\nControl: ${ast01.controlCode} (${ast01.title})`);
        console.log(`  Linked Policies: ${ast01.policies.length}`);
        ast01.policies.forEach(p => console.log(`    - ${p.policy.name} (${p.policy.status})`));
    } else {
        console.error('❌ AST-01 not found');
    }

    // Check Business Continuity Policy
    const bcp01 = await prisma.control.findFirst({
        where: { organizationId: org.id, controlCode: 'BCP-01' },
        include: { policies: { include: { policy: true } } }
    });

    if (bcp01) {
        console.log(`\nControl: ${bcp01.controlCode} (${bcp01.title})`);
        console.log(`  Linked Policies: ${bcp01.policies.length}`);
        bcp01.policies.forEach(p => console.log(`    - ${p.policy.name} (${p.policy.status})`));
    } else {
        console.error('❌ BCP-01 not found');
    }
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
