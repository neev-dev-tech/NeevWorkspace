
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    console.log('--- SEEDING PRODUCTION CONTROL LIBRARY ---');

    // 1. Ensure Organization
    let org = await prisma.organization.findFirst({ where: { name: 'Acme Corp' } });
    if (!org) {
        org = await prisma.organization.create({
            data: { name: 'Acme Corp', type: 'CLIENT', domain: 'acme.com' }
        });
        console.log('Created Org:', org.id);
    } else {
        console.log('Using Org:', org.id);
    }

    // 2. Ensure Frameworks
    const frameworks = [
        { name: 'PCI DSS', version: '4.0', type: 'STANDARD' },
        { name: 'ISO 27001', version: '2022', type: 'STANDARD' },
        { name: 'SOC 2', version: '2017', type: 'STANDARD' },
        { name: 'NIST CSF', version: '2.0', type: 'STANDARD' }
    ];

    const fwMap: Record<string, string> = {};

    for (const f of frameworks) {
        const fw = await prisma.framework.upsert({
            where: { id: 'generic-' + f.name }, // This might fail if ID is UUID. Let's findFirst instead.
            // schema uses UUID. We can't strict upsert on non-unique names easily without a unique constraint.
            update: {},
            create: {
                name: f.name,
                version: f.version,
                type: f.type,
                organizationId: org.id
            }
        }).catch(async () => {
            // Fallback find
            return await prisma.framework.findFirst({ where: { name: f.name, organizationId: org.id } });
        });

        // Actually, simple find first then create is safer for seeding logic if ID is uuid
        let exist = await prisma.framework.findFirst({ where: { name: f.name, organizationId: org.id } });
        if (!exist) {
            exist = await prisma.framework.create({
                data: { name: f.name, version: f.version, type: f.type, organizationId: org.id }
            });
        }
        fwMap[f.name] = exist.id;
        console.log(`Framework ${f.name} -> ${exist.id}`);
    }

    // 3. Define Controls (The Library)
    // user provided: IAM-01, IAM-02, IAM-03, IAM-05, VUL-01, VUL-02, LOG-01, LOG-03, IR-01, GOV-01, GOV-02
    const library = [
        {
            code: 'IAM-01',
            title: 'Privileged Access Management',
            description: 'Privileged access to systems and applications shall be restricted, approved, and reviewed periodically.',
            category: 'IAM',
            mappings: { 'PCI DSS': '7.2.2', 'ISO 27001': 'A.5.15', 'SOC 2': 'CC6.1', 'NIST CSF': 'AC-2' }
        },
        {
            code: 'IAM-02',
            title: 'Multi-Factor Authentication (MFA)',
            description: 'MFA shall be enforced for all privileged users and remote access.',
            category: 'IAM',
            automation: true,
            mappings: { 'PCI DSS': '8.4', 'ISO 27001': 'A.5.17', 'SOC 2': 'CC6.2', 'NIST CSF': 'IA-2' }
        },
        {
            code: 'IAM-03',
            title: 'Joiner / Mover / Leaver (JML)',
            description: 'User access shall be provisioned, modified, and revoked in a timely manner.',
            category: 'IAM',
            mappings: { 'PCI DSS': '7.3', 'ISO 27001': 'A.5.18', 'SOC 2': 'CC6.3', 'NIST CSF': 'AC-2' }
        },
        {
            code: 'IAM-05',
            title: 'Local Admin Password Management (LAPS)',
            description: 'Local administrator passwords shall be unique, rotated, and securely stored.',
            category: 'IAM',
            automation: true,
            mappings: { 'PCI DSS': '8.2', 'ISO 27001': 'A.5.17', 'SOC 2': 'CC6.2', 'NIST CSF': 'IA-5' }
        },
        {
            code: 'VUL-01',
            title: 'Endpoint Protection',
            description: 'Endpoints shall have active anti-malware protection.',
            category: 'VUL',
            automation: true,
            mappings: { 'PCI DSS': '5.1', 'ISO 27001': 'A.8.7', 'SOC 2': 'CC7.2', 'NIST CSF': 'SI-3' }
        },
        {
            code: 'VUL-02',
            title: 'Patch Management',
            description: 'Operating systems and applications shall be patched regularly.',
            category: 'VUL',
            automation: true,
            mappings: { 'PCI DSS': '6.3', 'ISO 27001': 'A.8.8', 'SOC 2': 'CC7.1', 'NIST CSF': 'SI-2' }
        },
        {
            code: 'LOG-01',
            title: 'Audit Logging',
            description: 'System activities shall be logged and monitored.',
            category: 'LOG',
            mappings: { 'PCI DSS': '10.2', 'ISO 27001': 'A.5.32', 'SOC 2': 'CC7.2', 'NIST CSF': 'AU-2' }
        },
        {
            code: 'LOG-03',
            title: 'Log Retention',
            description: 'Logs shall be retained for defined periods.',
            category: 'LOG',
            mappings: { 'PCI DSS': '10.5', 'ISO 27001': 'A.5.36', 'SOC 2': 'CC7.2', 'NIST CSF': 'AU-11' }
        },
        {
            code: 'IR-01',
            title: 'Incident Response Process',
            description: 'Security incidents shall be identified, responded to, and documented.',
            category: 'IR',
            mappings: { 'PCI DSS': '12.10', 'ISO 27001': 'A.5.25', 'SOC 2': 'CC7.4', 'NIST CSF': 'IR-4' }
        },
        {
            code: 'GOV-01',
            title: 'Policy Management',
            description: 'Information security policies shall be documented and reviewed annually.',
            category: 'GOV',
            mappings: { 'PCI DSS': '12.1', 'ISO 27001': 'A.5.1', 'SOC 2': 'CC1.2', 'NIST CSF': 'PL-2' }
        },
        {
            code: 'GOV-02',
            title: 'Risk Assessment',
            description: 'Risks shall be identified and managed.',
            category: 'GOV',
            mappings: { 'PCI DSS': '12.2', 'ISO 27001': 'A.8.2', 'SOC 2': 'CC3.1', 'NIST CSF': 'RA-3' }
        },
        {
            code: 'END-01',
            title: 'Endpoint Protection',
            description: 'Endpoints shall have active anti-malware and encryption protection.',
            category: 'END',
            automation: true,
            mappings: { 'SOC 2': 'CC6.1', 'NIST CSF': 'ID.AM-1' }
        }
    ];

    for (const c of library) {
        // Upsert Control
        let control = await prisma.control.findFirst({
            where: { controlCode: c.code, organizationId: org.id }
        });

        if (control) {
            console.log(`Updating Control ${c.code}`);
            control = await prisma.control.update({
                where: { id: control.id },
                data: {
                    title: c.title,
                    description: c.description,
                    category: c.category,
                    automationPossible: c.automation || false
                }
            });
        } else {
            console.log(`Creating Control ${c.code}`);
            control = await prisma.control.create({
                data: {
                    controlCode: c.code,
                    title: c.title,
                    description: c.description || '',
                    category: c.category,
                    automationPossible: c.automation || false,
                    organizationId: org.id,
                    status: 'ACTIVE'
                }
            });
        }

        // Mappings
        for (const [fwName, fwCode] of Object.entries(c.mappings)) {
            const fwId = fwMap[fwName];
            if (!fwId) continue; // Skip if fw not found (e.g. NIST vs NIST CSF naming)

            // Ensure FrameworkControl exists
            let fwCtrl = await prisma.frameworkControl.findFirst({
                where: { frameworkId: fwId, code: fwCode }
            });

            if (!fwCtrl) {
                fwCtrl = await prisma.frameworkControl.create({
                    data: {
                        frameworkId: fwId,
                        code: fwCode,
                        title: `${fwName} ${fwCode}`, // Placeholder title
                        description: `Requirement from ${fwName}`
                    }
                });
            }

            // Link
            const link = await prisma.controlFrameworkMapping.findFirst({
                where: { controlId: control.id, frameworkControlId: fwCtrl.id }
            });

            if (!link) {
                await prisma.controlFrameworkMapping.create({
                    data: { controlId: control.id, frameworkControlId: fwCtrl.id }
                });
                console.log(`  Linked to ${fwName} ${fwCode}`);
            }
        }
    }

    console.log('--- SEEDING COMPLETE ---');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
