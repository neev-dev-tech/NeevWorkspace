import { PrismaClient } from '@prisma/client';
import { AuditService } from '../src/lib/audit';

const prisma = new PrismaClient();

async function main() {
    // 1. Get Org and User
    const org = await prisma.organization.findFirst();
    const user = await prisma.user.findFirst({ where: { organizationId: org?.id } });

    if (!org || !user) {
        console.error('Data missing');
        return;
    }

    console.log(`Testing Unified Audit Logging for ${org.name}...`);

    // 2. Simulate Service Call (Directly calling Service, not API, to test DB write)
    await AuditService.log({
        action: 'POLICY_APPROVED',
        entityType: 'POLICY',
        entityId: 'test-policy-id',
        userId: user.id,
        userEmail: user.email,
        organizationId: org.id,
        metadata: { reason: 'Test Audit Log' }
    });

    // 3. Verify Log Exists
    const log = await prisma.auditLog.findFirst({
        where: {
            organizationId: org.id,
            action: 'POLICY_APPROVED',
            entityId: 'test-policy-id'
        },
        orderBy: { timestamp: 'desc' }
    });

    if (log && log.userEmail === user.email) {
        console.log('✅ Audit Log verification passed!');
    } else {
        console.error('❌ Audit Log verification failed.', log);
        process.exit(1);
    }
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
