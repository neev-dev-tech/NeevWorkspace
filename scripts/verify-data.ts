import { prisma } from '../src/lib/db';

async function main() {
    const users = await prisma.user.count();
    const risks = await prisma.risk.count();
    const controls = await prisma.control.count();
    const evidence = await prisma.evidence.count();

    console.log('--- Database Verification ---');
    console.log(`Users: ${users}`);
    console.log(`Risks: ${risks}`);
    console.log(`Controls: ${controls}`);
    console.log(`Evidence: ${evidence}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
