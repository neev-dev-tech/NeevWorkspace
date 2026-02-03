import { prisma } from '../src/lib/db';

async function listDebug() {
    const orgs = await prisma.organization.findMany();
    console.log('Orgs:', JSON.stringify(orgs, null, 2));

    const controls = await prisma.control.findMany({
        where: { controlCode: 'OPS-01' },
        select: {
            id: true,
            controlCode: true,
            organizationId: true
        }
    });
    console.log('Control OPS-01:', JSON.stringify(controls, null, 2));
}

listDebug()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
