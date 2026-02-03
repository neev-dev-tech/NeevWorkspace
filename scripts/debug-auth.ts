
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    console.log('Checking Prisma keys to verify models...');
    // Log keys starting with 'p' or 'P' to filter a bit
    const keys = Object.keys(prisma).filter(k => k.toLowerCase().startsWith('p'));
    console.log('Prisma Keys (p*):', keys);

    console.log('Checking for user: admin@neev.com');
    const user = await prisma.user.findUnique({
        where: { email: 'admin@neev.com' }
    });
    console.log('User result:', user);
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
