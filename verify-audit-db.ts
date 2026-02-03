
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Testing Audit Logging...');

        // 1. Get/Create Org
        let org = await prisma.organization.findFirst();
        if (!org) {
            org = await prisma.organization.create({
                data: { name: 'Audit Test Org', type: 'CLIENT' }
            });
        }

        // 2. Create Audit Log Entry
        const log = await prisma.auditLog.create({
            data: {
                action: 'TEST_ACTION',
                entityType: 'COMPANY',
                entityId: 'test-id-123',
                userId: 'user-id-456',
                userEmail: 'auditor@example.com',
                organizationId: org.id,
                metadata: JSON.stringify({ note: 'This is a test audit log' })
            }
        });

        console.log(`✅ Audit Log Created: ID ${log.id}`);
        console.log(`Action: ${log.action}, User: ${log.userEmail}`);

        // 3. Verify Reading
        const count = await prisma.auditLog.count();
        console.log(`Total Audit Logs: ${count}`);

    } catch (e) {
        console.error('❌ Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
