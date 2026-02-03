
const { PrismaClient } = require('@prisma/client');

async function main() {
    const prisma = new PrismaClient();
    try {
        console.log('Checking EvidenceTask model...');
        if (prisma.evidenceTask) {
            console.log('✅ prisma.evidenceTask exists!');
            const count = await prisma.evidenceTask.count();
            console.log(`Current EvidenceTask count: ${count}`);
        } else {
            console.error('❌ prisma.evidenceTask does NOT exist on the client instance.');
            console.log('Available models:', Object.keys(prisma).filter(k => !k.startsWith('_')));
        }

        console.log('Checking Evidence model fields...');
        // We can't easily check fields on the instance without dmmf, but we can try to create one or check properties if we had data.
        // Instead let's just create a dummy task to verify write.

        // We won't actually write to avoid polluting DB, but existence of the property is key.

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
