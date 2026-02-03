import { prisma } from '../src/lib/db';

async function listControls() {
    const controls = await prisma.control.findMany({
        select: {
            controlCode: true,
            title: true,
            description: true
        }
    });
    console.log(JSON.stringify(controls, null, 2));
}

listControls()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
