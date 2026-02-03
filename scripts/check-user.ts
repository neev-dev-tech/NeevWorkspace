
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    const email = 'founder@neev.com';
    console.log(`Checking for user: ${email}...`);

    const user = await prisma.user.findUnique({
        where: { email },
        include: { organization: true }
    });

    if (user) {
        console.log('✅ User found:', user);
    } else {
        console.log('❌ User NOT found.');

        // Auto-create to help the user
        console.log('Creating user to unblock...');
        const org = await prisma.organization.create({
            data: {
                name: 'Neev Corp',
                type: 'CLIENT',
                domain: 'neev.com'
            }
        });

        const newUser = await prisma.user.create({
            data: {
                email,
                fullName: 'Founder Neev',
                role: 'ORG_ADMIN',
                organizationId: org.id
            }
        });
        console.log('✅ User created:', newUser);
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
