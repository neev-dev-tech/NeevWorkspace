
const { PrismaClient } = require('@prisma/client');

async function main() {
    const prisma = new PrismaClient();
    try {
        console.log('Testing Evidence Task Creation...');

        // 1. Get an organization (or create one if empty)
        let org = await prisma.organization.findFirst();
        if (!org) {
            console.log('No org found, creating seed org...');
            org = await prisma.organization.create({
                data: {
                    name: 'Test Org',
                    type: 'CLIENT'
                }
            });
        }
        console.log(`Using Org ID: ${org.id}`);

        // 2. Create Evidence Task
        const task = await prisma.evidenceTask.create({
            data: {
                title: 'Test Evidence Task',
                organizationId: org.id,
                dueDate: new Date(),
                status: 'PENDING'
            }
        });

        console.log(`✅ Created Task: ${task.id}`);

        // 3. Create Evidence File linked to task
        const evidence = await prisma.evidence.create({
            data: {
                title: 'Test File',
                fileName: 'test.pdf',
                fileSize: 1024,
                fileUrl: '/uploads/test.pdf',
                taskId: task.id,
                organizationId: org.id
            }
        });

        console.log(`✅ Created Evidence linked to Task: ${evidence.id}`);

        // 4. Update Task Status
        const updatedTask = await prisma.evidenceTask.update({
            where: { id: task.id },
            data: { status: 'SUBMITTED' }
        });

        console.log(`✅ Updated Task Status: ${updatedTask.status}`);

    } catch (e) {
        console.error('❌ Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
