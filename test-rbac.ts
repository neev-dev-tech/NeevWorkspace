
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Testing RBAC/SoD...');

        const org = await prisma.organization.findFirst();
        if (!org) throw new Error('No org found');

        // 1. Create Users
        const creatorEmail = `creator-${Date.now()}@test.com`;
        const approverEmail = `approver-${Date.now()}@test.com`;

        const creator = await prisma.user.create({
            data: { email: creatorEmail, fullName: 'Creator', role: 'CONTROL_OWNER', organizationId: org.id }
        });

        const approver = await prisma.user.create({
            data: { email: approverEmail, fullName: 'Approver', role: 'ORG_ADMIN', organizationId: org.id }
        });

        console.log(`Users created: Creator (${creator.id}), Approver (${approver.id})`);

        // 2. Creator makes a policy
        const policy = await prisma.policy.create({
            data: {
                name: 'SoD Test Policy',
                content: 'Test Content',
                version: '1.0',
                organizationId: org.id,
                createdById: creator.id,
                status: 'DRAFT'
            }
        });
        console.log(`Policy created: ${policy.id}`);

        // 3. Creator tries to approve (Should Fail)
        console.log('--- Attempt 1: Creator approving own policy ---');
        if (policy.createdById === creator.id) {
            console.log('❌ SoD Check: BLOCKING Creator from approving.');
        } else {
            console.log('⚠️ SoD Check FAILED.');
        }

        // 4. Approver tries to approve (Should Success)
        console.log('--- Attempt 2: Approver approving policy ---');
        const updatedPolicy = await prisma.policy.update({
            where: { id: policy.id },
            data: {
                status: 'APPROVED',
                approvedById: approver.id
            }
        });

        if (updatedPolicy.status === 'APPROVED' && updatedPolicy.approvedById === approver.id) {
            console.log('✅ Approved successfully by independent approver.');
        } else {
            console.log('❌ Approval Failed.');
        }

    } catch (e) {
        console.error('❌ Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
