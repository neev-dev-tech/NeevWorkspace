import { prisma } from '../src/lib/db';

const FRAMEWORK_CONTROLS = {
    'SOC 2': [
        { id: 'CC1.1', title: 'Integrity and Ethical Values', desc: 'The entity demonstrates a commitment to integrity and ethical values.' },
        { id: 'CC1.2', title: 'Role of the Board', desc: 'The board of directors demonstrates independence from management and exercises oversight.' },
        { id: 'CC6.1', title: 'Logical Access Security', desc: 'The entity implements logical access security software over protected info assets.' },
        { id: 'CC6.6', title: 'Boundary Protection', desc: 'The entity implements logical access security measures to protect outer boundaries.' },
        { id: 'CC7.1', title: 'Detection and Monitoring', desc: 'The entity monitors the system to detect and respond to security anomalies.' }
    ],
    'ISO 27001': [
        { id: 'A.5.1', title: 'Policies for information security', desc: 'Policies shall be defined, approved by management, published and communicated.' },
        { id: 'A.6.1.2', title: 'Segregation of duties', desc: 'Conflicting duties and areas of responsibility shall be segregated.' },
        { id: 'A.8.2.1', title: 'Classification of information', desc: 'Information shall be classified in terms of legal requirements, value, criticality.' },
        { id: 'A.12.3.1', title: 'Information backup', desc: 'Backup copies of information, software and system images shall be taken regularily.' }
    ],
    'GDPR': [
        { id: 'Art. 5', title: 'Principles processing personal data', desc: 'Personal data shall be processed lawfully, fairly and in a transparent manner.' },
        { id: 'Art. 32', title: 'Security of processing', desc: 'Implementing appropriate technical and organizational measures to ensure security.' }
    ],
    'HIPAA': [
        { id: '164.308(a)(1)', title: 'Security Management Process', desc: 'Implement policies and procedures to prevent, detect, contain, and correct security violations.' },
        { id: '164.310(a)(1)', title: 'Facility Access Controls', desc: 'Implement policies and procedures to limit physical access to electronic info systems.' }
    ],
    'NIST AI RMF': [
        { id: 'GOVERN 1.1', title: 'Legal and Regulatory Compliance', desc: 'Policies regarding AI risk management are aligned with applicable laws.' },
        { id: 'MAP 1.1', title: 'Context Establishment', desc: 'Context is established and understood for each AI system usage.' },
        { id: 'MEASURE 2.2', title: 'System Reliability', desc: 'Mechanisms are in place to assess AI system trustworthiness.' },
        { id: 'MANAGE 2.4', title: 'Incident Response', desc: 'Response plans for AI incidents are in place and tested.' }
    ]
};

// PCI DSS Specific Structure with Evidence
const PCI_DSS_CONTROLS = [
    // Requirement 1
    {
        id: '1.1', title: 'Network Security Controls', desc: 'Network security controls are defined and implemented.',
        evidence: ['Network Security Policy', 'Firewall Standards', 'Network Architecture Diagram', 'Change Management Records']
    },
    {
        id: '1.2', title: 'Restrict Inbound/Outbound Traffic', desc: 'Inbound and outbound traffic is restricted to that which is necessary.',
        evidence: ['Firewall Rule Base Export', 'Firewall Rule Review Report']
    },
    {
        id: '1.3', title: 'Network Segmentation', desc: 'Network segmentation implemented to isolate CDE.',
        evidence: ['Segmentation Diagram', 'Penetration Test Report']
    },
    // Requirement 2
    {
        id: '2.1', title: 'Secure Configuration Standards', desc: 'Secure configuration standards defined for all system components.',
        evidence: ['OS Hardening Standard', 'CIS Benchmark Alignment Report']
    },
    {
        id: '2.2', title: 'Remove Default Accounts', desc: 'Default passwords and accounts removed before system deployment.',
        evidence: ['System Build Checklist', 'Configuration Screenshots']
    },
    // Requirement 3
    {
        id: '3.1', title: 'Data Retention', desc: 'Data retention minimized and purged regularly.',
        evidence: ['Data Retention Policy', 'Purge Job Logs']
    },
    {
        id: '3.4', title: 'PAN Masking', desc: 'PAN is masked when displayed (max first 6, last 4).',
        evidence: ['Application Screenshots', 'Code Review Artifacts']
    },
    {
        id: '3.6', title: 'Key Management', desc: 'Cryptographic key management keys are secured.',
        evidence: ['Key Management Policy', 'Key Rotation Logs']
    },
    // Requirement 4
    {
        id: '4.1', title: 'Encrypt Data in Transit', desc: 'Strong cryptography used during transmission over open networks.',
        evidence: ['TLS Configuration Screenshots', 'SSL Scan Results']
    },
    // Requirement 5
    {
        id: '5.1', title: 'Malware Protection', desc: 'Anti-malware software deployed on all systems.',
        evidence: ['Endpoint Protection Dashboard', 'Deployment Reports']
    },
    {
        id: '5.3', title: 'Malware Logs', desc: 'Anti-malware logs are reviewed regularly.',
        evidence: ['SIEM Alerts', 'Log Review Checklist']
    },
    // Requirement 6
    {
        id: '6.2', title: 'Patch Management', desc: 'Critical security patches applied within 1 month of release.',
        evidence: ['Patch Compliance Reports', 'Vulnerability Scan Results']
    },
    {
        id: '6.4', title: 'Change Management', desc: 'Change management process followed for all system changes.',
        evidence: ['Change Tickets', 'Approval Records']
    },
    // Requirement 7
    {
        id: '7.1', title: 'RBAC', desc: 'Access to system components is restricted based on business need to know.',
        evidence: ['RBAC Matrix', 'IAM Role Definitions']
    },
    {
        id: '7.4', title: 'Access Reviews', desc: 'Access for all users is reviewed at least every 6 months.',
        evidence: ['Access Review Report', 'Sign-off Records']
    },
    // Requirement 8
    {
        id: '8.2', title: 'MFA Enforcement', desc: 'Multi-factor authentication (MFA) is implemented for all CDE access.',
        evidence: ['MFA Policy Screenshots', 'Conditional Access Policies']
    },
    {
        id: '8.3', title: 'Password Policy', desc: 'Strong password policies are enforced.',
        evidence: ['Password Policy Document', 'GPO Screenshots']
    },
    // Requirement 9
    {
        id: '9.1', title: 'Physical Security', desc: 'Physical access to CDE systems is restricted.',
        evidence: ['Badge Access Logs', 'Visitor Logs']
    },
    // Requirement 10
    {
        id: '10.2', title: 'Log Integrity', desc: 'Audit logs are protected from destruction and unauthorized modification.',
        evidence: ['SIEM Architecture Diagram', 'Log Retention Configurations']
    },
    {
        id: '10.4', title: 'Daily Log Reviews', desc: 'Logs are reviewed daily for anomalies.',
        evidence: ['Log Review Checklist', 'SIEM Alert Reports']
    },
    // Requirement 11
    {
        id: '11.2', title: 'Penetration Testing', desc: 'Internal and external penetration testing performed annually.',
        evidence: ['Penetration Test Report', 'Remediation Tracker']
    },
    {
        id: '11.5', title: 'Segmentation Testing', desc: 'Segmentation controls are tested annually.',
        evidence: ['Segmentation Test Results', 'Firewall Validation Output']
    },
    // Requirement 12
    {
        id: '12.1', title: 'Information Security Policy', desc: 'Establish, publish, maintaining, and disseminate a security policy.',
        evidence: ['Information Security Policy', 'Annual Policy Review Sign-off']
    },
    {
        id: '12.10', title: 'Incident Response', desc: 'Incident response plan implemented and tested.',
        evidence: ['IR Plan', 'Tabletop Exercise Results']
    }
];

async function main() {
    console.log('🚀 Seeding Frameworks & Evidence Tasks...');

    const orgs = await prisma.organization.findMany(); // Seed for ALL orgs
    if (orgs.length === 0) {
        console.error('❌ No organizations found.');
        return;
    }

    for (const org of orgs) {
        console.log(`Processing Org: ${org.name}`);

        // 1. Process Generic Frameworks
        for (const [framework, controls] of Object.entries(FRAMEWORK_CONTROLS)) {
            console.log(`  Processing ${framework}...`);
            for (const c of controls) {
                await upsertControl(org.id, c.id, c.title, c.desc, framework);
            }
        }

        // 2. Process PCI DSS (Detailed)
        console.log(`  Processing PCI DSS...`);
        for (const c of PCI_DSS_CONTROLS) {
            // Upsert Control
            const control = await upsertControl(org.id, c.id, c.title, c.desc, 'PCI DSS');

            // Upsert Detailed Evidence Tasks
            if (control && c.evidence) {
                for (const evTitle of c.evidence) {
                    // Check if task exists for this control
                    const existingTask = await prisma.evidenceTask.findFirst({
                        where: {
                            controlId: control.id,
                            title: `Upload ${evTitle}`
                        }
                    });

                    if (!existingTask) {
                        await prisma.evidenceTask.create({
                            data: {
                                title: `Upload ${evTitle}`,
                                description: `Please provide: ${evTitle}`,
                                // type: 'MANUAL',
                                status: 'PENDING',
                                controlId: control.id,
                                organizationId: org.id
                            }
                        });
                        console.log(`    + Created Task: Upload ${evTitle}`);
                    }
                }
            }
        }
    }

    console.log('✅ Seeding Complete!');
}

async function upsertControl(orgId: string, controlId: string, title: string, desc: string, _framework: string) {
    const existing = await prisma.control.findFirst({
        where: { organizationId: orgId, controlCode: controlId }
    });

    if (existing) {
        return await prisma.control.update({
            where: { id: existing.id },
            data: {
                // frameworkIds: framework,
                description: desc,
                title: title
            }
        });
    } else {
        return await prisma.control.create({
            data: {
                organizationId: orgId,
                controlCode: controlId,
                title: title,
                description: desc,
                // frameworkIds: framework,
                status: 'DRAFT'
            }
        });
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
