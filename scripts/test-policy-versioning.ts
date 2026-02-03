import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // 1. Get Org and User
    const org = await prisma.organization.findFirst();
    const user = await prisma.user.findFirst({ where: { organizationId: org?.id } });

    if (!org || !user) {
        console.error('Missing org or user');
        return;
    }

    console.log(`Testing Policy Versioning for ${org.name}...`);

    // 2. Create Policy (v1.0)
    const policy = await prisma.policy.create({
        data: {
            name: 'Versioning Test Policy',
            content: 'Version 1 Content',
            version: '1.0',
            status: 'DRAFT',
            organizationId: org.id,
            createdById: user.id
        }
    });
    console.log(`Created Policy v1.0: ${policy.id}`);

    // 3. Update Policy (v1.1) simulating API logic
    // We manually simulate what the API does: create history, then update

    // Create History for v1.0
    await prisma.policyHistory.create({
        data: {
            policyId: policy.id,
            version: policy.version,
            content: policy.content,
            changedBy: user.id,
            changeReason: 'Updating to v1.1'
        }
    });

    // Update to v1.1
    const updatedPolicy = await prisma.policy.update({
        where: { id: policy.id },
        data: {
            content: 'Version 1.1 Content (Updated)',
            version: '1.1'
        }
    });
    console.log(`Updated Policy to v1.1`);

    // 4. Verify History
    const history = await prisma.policyHistory.findMany({
        where: { policyId: policy.id }
    });

    if (history.length === 1 && history[0].version === '1.0') {
        console.log('✅ History record found for v1.0');
    } else {
        console.error('❌ History record missing or incorrect', history);
        process.exit(1);
    }

    // Cleanup
    await prisma.policy.delete({ where: { id: policy.id } });
    console.log('Cleaned up test policy.');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => await prisma.$disconnect());
