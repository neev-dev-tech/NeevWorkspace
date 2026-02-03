import { prisma } from '../src/lib/db';
import { synthetic } from '../src/lib/synthetic';

async function main() {
    console.log('🚀 Starting synthetic data generation...');

    // 1. Get or Create Organization
    let org = await prisma.organization.findFirst();
    if (!org) {
        console.log('Creating default organization...');
        org = await prisma.organization.create({
            data: {
                name: 'Acme Corp (Synthetic)',
                type: 'CLIENT',
            },
        });
    }
    console.log(`Using Organization: ${org.name} (${org.id})`);

    // 2. Generate Users
    console.log('Generating Users...');
    const users = synthetic.user.generate(5);
    for (const u of users) {
        await prisma.user.create({
            data: {
                ...u,
                organizationId: org.id,
            }
        }).catch(() => console.log(`Skipping user ${u.email} (likely exists)`));
    }

    // 3. Generate Risks
    console.log('Generating Risks...');
    const risks = synthetic.risk.generate(10);
    for (const r of risks) {
        await prisma.risk.create({
            data: {
                ...r,
                title: r.description ? r.description.substring(0, 50) : 'Risk Title',
                riskScore: (r.likelihood || 1) * (r.impact || 1),
                category: 'Operational',
                organizationId: org.id,
            },
        });
    }

    // 4. Generate Controls
    console.log('Generating Controls...');
    const controls = synthetic.control.generate(5, 'ISO');
    for (const c of controls) {
        await prisma.control.create({
            data: {
                ...c,
                controlCode: c.controlId || `CTRL-${Math.random().toString(36).substring(7)}`,
                organizationId: org.id,
            },
        });
    }

    // 5. Generate Evidence
    console.log('Generating Evidence...');
    // Find some controls to attach evidence to
    const dbControls = await prisma.control.findMany({ where: { organizationId: org.id }, take: 5 });

    if (dbControls.length > 0) {
        const evidence = synthetic.evidence.generate(10);
        for (const e of evidence) {
            // Pick random control
            const control = dbControls[Math.floor(Math.random() * dbControls.length)];

            await prisma.evidence.create({
                data: {
                    ...e,
                    organizationId: org.id,
                    controlId: control.id,
                },
            });
        }
    }

    console.log('✅ Synthetic data generation complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
