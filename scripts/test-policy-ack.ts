import { prisma } from '../src/lib/db';
import { AuditService } from '../src/lib/audit';

async function main() {
    console.log('Testing Policy Acknowledgment Flow...');

    // 1. Setup Data
    const org = await prisma.organization.findFirst();
    if (!org) throw new Error('No organization found');

    const uniqueId = `test-${Date.now()}`;
    const user = await prisma.user.create({
        data: {
            email: `viewer-${uniqueId}@example.com`,
            fullName: 'Test Viewer',
            role: 'READ_ONLY_VIEWER',
            organizationId: org.id
        }
    });

    const policy = await prisma.policy.create({
        data: {
            name: `Policy ${uniqueId}`,
            status: 'PUBLISHED',
            version: '1.0',
            organizationId: org.id,
            content: 'Must read this.'
        }
    });

    console.log(`Created User: ${user.email} (${user.id})`);
    console.log(`Created Policy: ${policy.name} (${policy.id})`);

    // 2. Simulate Acknowledgment (API Logic)
    console.log('Simulating Acknowledgment...');
    const attestation = await prisma.policyAttestation.create({
        data: {
            policyId: policy.id,
            userId: user.id,
            status: 'ACKNOWLEDGED',
            attestedAt: new Date()
        }
    });

    // 3. Simulate Audit Log (API Logic)
    await AuditService.log({
        action: 'POLICY_ACKNOWLEDGED',
        entityType: 'POLICY',
        entityId: policy.id,
        userId: user.id,
        userEmail: user.email,
        organizationId: org.id,
        metadata: { attestationId: attestation.id }
    });

    // 4. Verification
    const savedAttestation = await prisma.policyAttestation.findFirst({
        where: { id: attestation.id }
    });

    const savedLog = await prisma.auditLog.findFirst({
        where: {
            entityId: policy.id,
            action: 'POLICY_ACKNOWLEDGED'
        },
        orderBy: { timestamp: 'desc' }
    });

    if (savedAttestation && savedLog) {
        console.log('✅ Policy Attestation saved.');
        console.log('✅ Audit Log entry found.');
    } else {
        console.error('❌ Verification Failed.');
        if (!savedAttestation) console.error('- Missing Attestation');
        if (!savedLog) console.error('- Missing Audit Log');
        process.exit(1);
    }

    // Cleanup
    await prisma.policyAttestation.deleteMany({ where: { policyId: policy.id } });
    await prisma.auditLog.deleteMany({ where: { entityId: policy.id } });
    await prisma.policy.delete({ where: { id: policy.id } });
    await prisma.user.delete({ where: { id: user.id } });
    console.log('Cleanup complete.');
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
