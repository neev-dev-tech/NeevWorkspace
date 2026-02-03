import { prisma } from '../src/lib/db';

// Master Control Library
// Source: User provided "The BEST WAY: Unified Control Framework"
// Mappings: PCI DSS, ISO 27001, SOC 2, NIST 800-53
const MASTER_CONTROLS = [
    // --- IAM: Identity & Access Management ---
    {
        id: 'IAM-01',
        title: 'Least Privilege Access',
        desc: 'Access is granted based on least privilege and business need. Maps to: PCI 7.2, ISO A.5.15, SOC 2 CC6.1, NIST AC-2.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA', 'GDPR']
    },
    {
        id: 'IAM-02',
        title: 'MFA Enforcement',
        desc: 'MFA is enforced for privileged, remote, and CDE access. Maps to: PCI 8.2, ISO A.5.17, SOC 2 CC6.2, NIST IA-2.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA', 'GDPR']
    },
    {
        id: 'IAM-03',
        title: 'Access Reviews',
        desc: 'User access is reviewed periodically (e.g. quarterly/semi-annually). Maps to: PCI 8.6, ISO A.5.18, SOC 2 CC6.3, NIST AC-2(3).',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53']
    },
    {
        id: 'IAM-05',
        title: 'Local Admin Password Rotation',
        desc: 'Local admin passwords are unique and rotated regularly (LAPS).',
        frameworks: ['PCI DSS', 'NIST 800-53', 'ISO 27001']
    },

    // --- LOG: Logging & Monitoring ---
    {
        id: 'LOG-01',
        title: 'Centralized Logging',
        desc: 'Audit logs are enabled and centrally collected. Maps to: PCI 10.2, ISO A.8.15, SOC 2 CC7.2, NIST AU-2.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA', 'GDPR']
    },
    {
        id: 'LOG-03',
        title: 'Log Review',
        desc: 'Security logs are reviewed regularly for anomalies. Maps to: PCI 10.4, ISO A.8.16, SOC 2 CC7.3, NIST AU-6.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53']
    },

    // --- VUL: Vulnerability Management ---
    {
        id: 'VUL-01',
        title: 'Vulnerability Scanning',
        desc: 'Vulnerability scans are performed regularly (e.g. quarterly). Maps to: PCI 11.3, ISO A.8.8, SOC 2 CC7.1, NIST RA-5.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA']
    },
    {
        id: 'VUL-02',
        title: 'Patch Management',
        desc: 'Critical security patches are applied within established SLAs. Maps to: PCI 6.3, ISO A.8.9, NIST SI-2.',
        frameworks: ['PCI DSS', 'ISO 27001', 'NIST 800-53', 'SOC 2']
    },

    // --- IR: Incident Response ---
    {
        id: 'IR-01',
        title: 'Incident Response Plan',
        desc: 'Incident response plan is documented, tested, and maintained. Maps to: PCI 12.10, ISO A.5.25, SOC 2 CC8.1, NIST IR-1.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA', 'GDPR']
    },

    // --- GOV: Governance ---
    {
        id: 'GOV-01',
        title: 'Security Policy Management',
        desc: 'Information security policy is approved, published, and reviewed. Maps to: ISO A.5.1, SOC 2 CC3.2.',
        frameworks: ['ISO 27001', 'SOC 2', 'PCI DSS', 'NIST 800-53', 'HIPAA']
    },

    // --- NET: Network Security ---
    {
        id: 'NET-01',
        title: 'Network Firewalls',
        desc: 'Firewalls are deployed to restrict traffic at network boundaries. Maps to: PCI 1.2, NIST SC-7.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53']
    },

    // --- CRY: Cryptography ---
    {
        id: 'CRY-01',
        title: 'Encryption at Rest',
        desc: 'Sensitive data is encrypted at rest. Maps to: PCI 3.5, ISO A.8.24, SOC 2 CC6.7, NIST IA-7.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA', 'GDPR']
    },
    {
        id: 'CRY-02',
        title: 'Encryption in Transit',
        desc: 'Sensitive data is encrypted during transmission. Maps to: PCI 4.2, ISO A.8.24, SOC 2 CC6.7, NIST SC-8.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA']
    },
    // --- AST: Asset Management ---
    {
        id: 'AST-01',
        title: 'Asset Inventory',
        desc: 'All information assets are identified and recorded in an inventory. Maps to: PCI 2.4, ISO A.5.9, SOC 2 CC1.4.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA']
    },
    {
        id: 'AST-02',
        title: 'Asset Ownership',
        desc: 'Assets have assigned owners responsible for their security. Maps to: ISO A.5.9, NIST CM-8.',
        frameworks: ['ISO 27001', 'NIST 800-53']
    },
    {
        id: 'AST-03',
        title: 'Acceptable Use',
        desc: 'Assets are used only for authorized business purposes. Maps to: PCI 12.3, ISO A.5.10.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2']
    },

    // --- RSK: Risk Management ---
    {
        id: 'RSK-01',
        title: 'Risk Assessment Process',
        desc: 'Risks are identified and assessed at least annually. Maps to: PCI 12.2, ISO A.5.4, SOC 2 CC3.1.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA']
    },
    {
        id: 'RSK-02',
        title: 'Risk Treatment',
        desc: 'Identified risks are mitigated, transferred, accepted, or avoided. Maps to: ISO A.5.4, NIST RA-3.',
        frameworks: ['ISO 27001', 'NIST 800-53', 'SOC 2']
    },

    // --- VND: Vendor Risk ---
    {
        id: 'VND-01',
        title: 'Vendor Due Diligence',
        desc: 'Vendors are vetted for security before onboarding. Maps to: PCI 12.8, ISO A.5.19, SOC 2 CC9.2.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53']
    },
    {
        id: 'VND-02',
        title: 'Vendor Monitoring',
        desc: 'Vendor security performance is monitored regularly. Maps to: ISO A.5.22, NIST SR-3.',
        frameworks: ['ISO 27001', 'NIST 800-53']
    },

    // --- BCP: Business Continuity ---
    {
        id: 'BCP-01',
        title: 'Business Continuity Plan',
        desc: 'BCP/DR plans are documented and tested annually. Maps to: PCI 12.10, ISO A.5.29, SOC 2 CC7.3.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2', 'NIST 800-53', 'HIPAA']
    },
    {
        id: 'BCP-02',
        title: 'Data Backups',
        desc: 'Data is backed up regularly and tested for recovery. Maps to: PCI DSS 12.10.1, ISO A.5.30.',
        frameworks: ['PCI DSS', 'ISO 27001', 'SOC 2']
    }
];

async function main() {
    console.log('🚀 Seeding Unified Control Framework (UCF)...');

    const orgs = await prisma.organization.findMany();
    if (orgs.length === 0) {
        console.error('❌ No organizations found.');
        return;
    }

    // We will clear existing controls to avoid duplicates/confusion with old framework-specific IDs logic
    // OR we can just upsert. Given the ID scheme change (from "CC1.1" to "GOV-01"), upsert won't match.
    // Ideally, we should wipe previous controls for a clean slate demo. 
    // BUT user might have data. Let's just Add/Upsert these new ones.

    // Actually, to make the dashboard look clean as requested ("The BEST WAY"), 
    // let's try to delete old controls that utilize the old ID scheme if possible, or just append.
    // For safety, let's just append/upsert. The UI filters by framework name, so if we map properly, it works.

    for (const org of orgs) {
        console.log(`Processing Org: ${org.name}`);

        // Optional: Clear old/duplicate controls if you want a pristine state
        // await prisma.control.deleteMany({ where: { organizationId: org.id } }); 

        for (const c of MASTER_CONTROLS) {
            // Join frameworks into a comma-separated string for the simple `frameworkIds` field
            const _frameworkString = c.frameworks.join(', ');

            const existing = await prisma.control.findFirst({
                where: {
                    organizationId: org.id,
                    controlCode: c.id
                }
            });

            if (existing) {
                console.log(`  Updating ${c.id}`);
                await prisma.control.update({
                    where: { id: existing.id },
                    data: {
                        title: c.title,
                        description: c.desc,
                        // frameworkIds: frameworkString
                    }
                });
            } else {
                console.log(`  Creating ${c.id}`);
                await prisma.control.create({
                    data: {
                        organizationId: org.id,
                        controlCode: c.id,
                        title: c.title,
                        description: c.desc,
                        // frameworkIds: frameworkString,
                        status: 'DRAFT'
                    }
                });
            }
        }
    }

    console.log('✅ UCF Seeding Complete!');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
