
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Creating user admin@neev.com...');

    // 1. Create Organization
    let org = await prisma.organization.findFirst({
        where: { name: 'Neev' }
    });

    if (!org) {
        org = await prisma.organization.create({
            data: {
                name: 'Neev',
                type: 'CLIENT',
                domain: 'neev.com'
            }
        });
        console.log('Created Organization:', org.id);
    } else {
        console.log('Using existing Organization:', org.id);
    }

    // 2. Create User
    const email = 'admin@neev.com';
    let user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        user = await prisma.user.create({
            data: {
                email,
                fullName: 'Neev Admin',
                role: 'ORG_ADMIN',
                organizationId: org.id
            }
        });
        console.log('Created User:', user.email);
    } else {
        console.log('User already exists:', user.email);
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
