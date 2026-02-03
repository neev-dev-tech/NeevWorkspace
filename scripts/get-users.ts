import { prisma } from '../src/lib/db';

async function main() {
    const users = await prisma.user.findMany({
        take: 5,
        select: { email: true, role: true, fullName: true }
    });

    console.log('--- Demo Users ---');
    users.forEach(u => {
        console.log(`Email: ${u.email} | Role: ${u.role} | Name: ${u.fullName}`);
    });
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
