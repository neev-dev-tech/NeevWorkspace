import { prisma } from '../src/lib/db';

const POLICIES = [
    {
        title: 'Information Security Policy',
        version: '1.0',
        content: 'https://docs.acme.com/infosec-policy',
        department: 'IT Security',
        status: 'PUBLISHED',
        controls: ['GOV-01', 'LOG-01', 'VUL-01', 'CRY-01', 'CRY-02']
    },
    {
        title: 'Access Control Policy',
        version: '1.2',
        content: 'https://docs.acme.com/access-policy',
        department: 'Identity Team',
        status: 'PUBLISHED',
        controls: ['IAM-01', 'IAM-02', 'IAM-03', 'IAM-05']
    },
    {
        title: 'Incident Response Policy',
        version: '2.0',
        content: 'https://docs.acme.com/ir-policy',
        department: 'SOC',
        status: 'PUBLISHED',
        controls: ['IR-01', 'LOG-03']
    },
    {
        title: 'Asset Management Policy',
        version: '1.0',
        content: 'https://docs.acme.com/asset-policy',
        department: 'IT Asset Management',
        status: 'PUBLISHED',
        controls: ['AST-01', 'AST-02', 'AST-03']
    },
    {
        title: 'Risk Management Policy',
        version: '1.0',
        content: 'https://docs.acme.com/risk-policy',
        department: 'Risk & Compliance',
        status: 'PUBLISHED',
        controls: ['RSK-01', 'RSK-02']
    },
    {
        title: 'Vendor Risk Management Policy',
        version: '1.0',
        content: 'https://docs.acme.com/vendor-policy',
        department: 'Procurement',
        status: 'PUBLISHED',
        controls: ['VND-01', 'VND-02']
    },
    {
        title: 'Logging & Monitoring Policy',
        version: '1.0',
        content: 'https://docs.acme.com/logging-policy',
        department: 'SOC',
        status: 'PUBLISHED',
        controls: ['LOG-01', 'LOG-03']
    },
    {
        title: 'Business Continuity Policy',
        version: '1.0',
        content: 'https://docs.acme.com/bcp-policy',
        department: 'business-continuity',
        status: 'PUBLISHED',
        controls: ['BCP-01', 'BCP-02']
    },
    {
        title: 'Network Security Policy',
        version: '1.1',
        content: 'https://docs.acme.com/network-policy',
        department: 'Network Operations',
        status: 'DRAFT',
        controls: ['NET-01', 'VUL-01']
    }
];

async function main() {
    console.log('🚀 Seeding Master Policies...');

    const orgs = await prisma.organization.findMany();
    if (orgs.length === 0) {
        console.error('❌ No organizations found.');
        return;
    }

    for (const org of orgs) {
        console.log(`Processing Org: ${org.name}`);

        for (const p of POLICIES) {
            // Find controls to link
            const linkedControls = await prisma.control.findMany({
                where: {
                    organizationId: org.id,
                    controlCode: { in: p.controls }
                }
            });

            console.log(`  Policy "${p.title}" links to ${linkedControls.length} controls.`);

            const existing = await prisma.policy.findFirst({
                where: { organizationId: org.id, name: p.title }
            });

            if (existing) {
                console.log(`  Updating ${p.title}`);
                await prisma.policy.update({
                    where: { id: existing.id },
                    data: {
                        version: p.version,
                        content: p.content,
                        // department: p.department,
                        status: p.status,
                        controls: {
                            set: linkedControls.map(c => ({ id: c.id })) // Replace existing links
                        }
                    }
                });
            } else {
                console.log(`  Creating ${p.title}`);
                await prisma.policy.create({
                    data: {
                        organizationId: org.id,
                        name: p.title,
                        version: p.version,
                        content: p.content,
                        // department: p.department,
                        status: p.status,
                        controls: {
                            connect: linkedControls.map(c => ({ id: c.id }))
                        }
                    }
                });
            }
        }
    }
    console.log('✅ Policy Seeding Complete!');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
