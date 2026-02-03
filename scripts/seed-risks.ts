import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // Get the first organization
    const org = await prisma.organization.findFirst();
    if (!org) {
        console.log('No organization found. Please run the main seed script first.');
        return;
    }

    console.log(`Seeding risks for organization: ${org.name} (${org.id})`);

    // Clear existing risks
    await prisma.risk.deleteMany({
        where: { organizationId: org.id }
    });

    const risks = [
        { title: 'Data Breach via Phishing', likelihood: 4, impact: 5, category: 'Security' },
        { title: 'Server Downtime > 4h', likelihood: 2, impact: 5, category: 'Operational' },
        { title: 'GDPR Non-compliance', likelihood: 3, impact: 5, category: 'Compliance' },
        { title: 'Loss of Key Personnel', likelihood: 2, impact: 4, category: 'Strategic' },
        { title: 'Vendor Bankruptcy', likelihood: 2, impact: 3, category: 'Third-Party' },
        { title: 'Minor Bug in Production', likelihood: 5, impact: 1, category: 'Operational' },
        { title: 'Office WiFi Outage', likelihood: 4, impact: 2, category: 'Operational' },
        { title: 'Laptop Theft', likelihood: 3, impact: 3, category: 'Security' },
        { title: 'Expired SSL Certificate', likelihood: 1, impact: 4, category: 'Security' },
        { title: 'Missed Audit Deadline', likelihood: 2, impact: 3, category: 'Compliance' },
        { title: 'Unauthorized Access', likelihood: 3, impact: 5, category: 'Security' },
        { title: 'Data Corruption', likelihood: 2, impact: 5, category: 'Operational' },
        { title: 'Email Spoofing', likelihood: 4, impact: 3, category: 'Security' },
        { title: 'Insider Threat', likelihood: 2, impact: 5, category: 'Security' },
        { title: 'Cloud Misconfiguration', likelihood: 3, impact: 4, category: 'Security' },
    ];

    for (const r of risks) {
        const score = r.likelihood * r.impact;
        let level = 'LOW';
        if (score >= 15) level = 'CRITICAL';
        else if (score >= 10) level = 'HIGH'; // Adjusted logic for demo
        else if (score >= 6) level = 'MEDIUM';

        await prisma.risk.create({
            data: {
                title: r.title,
                description: `Simulated risk for ${r.title}`,
                likelihood: r.likelihood,
                impact: r.impact,
                riskScore: score,
                level,
                category: r.category,
                organizationId: org.id,
                status: 'OPEN'
            }
        });
    }

    console.log('✅ Risks seeded successfully');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
