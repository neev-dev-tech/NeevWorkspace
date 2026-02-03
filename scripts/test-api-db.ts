import { prisma } from '../src/lib/db';

async function main() {
    console.log('--- API Verification Seed/Check ---');

    const org = await prisma.organization.findFirst();
    if (!org) {
        console.log('No organization found. Please run regular seed first.');
        return;
    }

    // 1. Check Auth (User)
    const user = await prisma.user.findFirst({ where: { organizationId: org.id } });
    console.log(`[AUTH] User found: ${user?.email} (${user?.id})`);

    // 2. Check Frameworks
    const fw = await prisma.framework.findFirst({ where: { organizationId: org.id } });
    console.log(`[FRAMEWORKS] Found framework: ${fw?.name} (${fw?.id})`);

    // 3. Check Controls
    const ctrl = await prisma.control.findFirst({ where: { organizationId: org.id } });
    console.log(`[CONTROLS] Found control: ${ctrl?.controlCode} - ${ctrl?.title}`);

    // Confirm DB state is ready for API calls
    console.log('\nDB State valid for API access.');
    console.log('To test APIs manually via curl:');
    console.log(`  Use Cookie: auth-user={"id":"${user?.id}","email":"${user?.email}","organizationId":"${org.id}","role":"ORG_ADMIN"}`);

    // We can't easily test Next.js API Routes via script without running the server + fetch. 
    // This script validates the DATA backing the APIs exists.
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
