import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed...');

    // 1. Clean up
    await prisma.review.deleteMany();
    await prisma.evidence.deleteMany();
    await prisma.control.deleteMany();
    await prisma.audit.deleteMany();
    await prisma.framework.deleteMany();
    await prisma.policy.deleteMany();
    await prisma.user.deleteMany();
    await prisma.organization.deleteMany();

    // 2. Create Organization
    const org = await prisma.organization.create({
        data: {
            name: 'Acme Corp',
            industry: 'Technology',
            domain: 'acme.com',
        },
    });

    // 3. Create Users
    const passwordHash = await bcrypt.hash('password123', 10);

    await prisma.user.create({
        data: {
            email: 'admin@acme.com',
            fullName: 'Admin User',
            passwordHash,
            role: 'ORG_ADMIN',
            organizationId: org.id,
        },
    });

    await prisma.user.create({
        data: {
            email: 'owner@acme.com',
            fullName: 'Control Owner',
            passwordHash,
            role: 'CONTROL_OWNER',
            organizationId: org.id,
        },
    });

    await prisma.user.create({
        data: {
            email: 'auditor@acme.com',
            fullName: 'Internal Auditor',
            passwordHash,
            role: 'INTERNAL_AUDITOR',
            organizationId: org.id,
        },
    });

    // 4. Create Frameworks
    const frameworks = [
        {
            name: 'ISO/IEC 27001:2013',
            version: '2013',
            description: 'Information security management systems',
            controls: [
                { code: 'A.5.1.1', title: 'Policies for Information Security', description: 'Policies for info sec shall be defined and approved.', evidence: 'Security Policy' },
                { code: 'A.9.2.1', title: 'User Registration', description: 'Formal user registration process.', evidence: 'Access Request Form' },
                { code: 'A.12.3.1', title: 'Backup', description: 'Backup copies of information and software shall be taken.', evidence: 'Backup Logs' }
            ]
        },
        {
            name: 'SOC 2 Type II',
            version: '2017',
            description: 'Trust Services Criteria',
            controls: [
                { code: 'CC1.1', title: 'COSO Principle 1: Integrity and Ethical Values', description: 'The entity demonstrates a commitment to integrity and ethical values.', evidence: 'Code of Conduct' },
                { code: 'CC6.1', title: 'Logical Access Security', description: 'The entity implements logical access security software.', evidence: 'Access Review Logs' },
                { code: 'CC7.1', title: 'System Operations', description: 'To meet its objectives, the entity uses detection and monitoring procedures.', evidence: 'Monitoring Alerts' }
            ]
        },
        {
            name: 'PCI DSS',
            version: '4.0',
            description: 'Payment Card Industry Data Security Standard',
            controls: [
                { code: '1.1', title: 'Install and maintain network security controls', description: 'Network security controls (NSCs) are configured and maintained.', evidence: 'Firewall Configs' },
                { code: '3.2', title: 'Account Data Storage', description: 'Storage of account data is kept to a minimum.', evidence: 'Data Retention Policy' },
                { code: '8.2', title: 'Strong Authentication', description: 'Strong authentication for all access to CDE.', evidence: 'MFA Configuration' }
            ]
        },
        {
            name: 'HIPAA',
            version: '2013',
            description: 'Health Insurance Portability and Accountability Act',
            controls: [
                { code: '164.308(a)(1)', title: 'Security Management Process', description: 'Implement policies and procedures to prevent, detect, contain, and correct security violations.', evidence: 'Risk Assessment' },
                { code: '164.310(a)(1)', title: 'Facility Access Controls', description: 'Limit physical access to electronic information systems.', evidence: 'Visitor Logs' },
                { code: '164.312(a)(1)', title: 'Access Control', description: 'Implement technical policies and procedures for electronic information systems.', evidence: 'Unique User IDs' }
            ]
        },
        {
            name: 'GDPR',
            version: '2016',
            description: 'General Data Protection Regulation',
            controls: [
                { code: 'Art. 32', title: 'Security of processing', description: 'Implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk.', evidence: 'Encryption Policy' },
                { code: 'Art. 33', title: 'Notification of data breach', description: 'Notify the supervisory authority without undue delay.', evidence: 'Incident Response Plan' },
                { code: 'Art. 37', title: 'Data Protection Officer', description: 'Designation of the data protection officer.', evidence: 'DPO Appointment Letter' }
            ]
        }
    ];

    for (const fwData of frameworks) {
        const fw = await prisma.framework.create({
            data: {
                name: fwData.name,
                version: fwData.version,
                description: fwData.description,
            },
        });

        for (const c of fwData.controls) {
            await prisma.control.create({
                data: {
                    controlCode: c.code,
                    title: c.title,
                    description: c.description,
                    evidenceRequired: c.evidence,
                    frameworkId: fw.id,
                },
            });
        }
    }

    console.log('✅ Seed completed with Multi-Framework Reference Data!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
