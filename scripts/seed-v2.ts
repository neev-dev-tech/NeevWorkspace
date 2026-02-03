
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting GRC v2 Seeding...');

    // 1. Create Organization
    const org = await prisma.organization.create({
        data: {
            name: 'Acme Corp',
            type: 'CLIENT',
            domain: 'acme.com',
        },
    });
    console.log(`✅ Created Organization: ${org.name}`);

    // 2. Create Users
    const admin = await prisma.user.create({
        data: {
            email: 'admin@acme.com',
            fullName: 'Alice Admin',
            role: 'ADMIN',
            organizationId: org.id,
        },
    });

    const _auditor = await prisma.user.create({
        data: {
            email: 'audit@firm.com',
            fullName: 'Bob Auditor',
            role: 'AUDITOR',
            organizationId: org.id,
        },
    });
    console.log(`✅ Created Users: Admin & Auditor`);

    // 3. Create Frameworks
    const soc2 = await prisma.framework.create({
        data: {
            name: 'SOC 2',
            version: '2017',
            description: 'AICPA Service Organization Control 2',
            type: 'STANDARD',
            organizationId: org.id,
        },
    });

    const iso27001 = await prisma.framework.create({
        data: {
            name: 'ISO 27001',
            version: '2022',
            description: 'Information Security Management System',
            type: 'STANDARD',
            organizationId: org.id,
        },
    });
    console.log(`✅ Created Frameworks: SOC 2 & ISO 27001`);

    // 4. Create Framework Controls (Subset)
    const soc_cc61 = await prisma.frameworkControl.create({
        data: {
            frameworkId: soc2.id,
            code: 'CC6.1',
            title: 'Logical Access Security',
            description: 'The entity implements logical access security software, infrastructure, and architectures over protected information assets to protect them from security events to meet the entity\'s objectives.',
            category: 'Security',
        },
    });

    const iso_a92 = await prisma.frameworkControl.create({
        data: {
            frameworkId: iso27001.id,
            code: 'A.9.2',
            title: 'User Access Provisioning',
            description: 'A formal user registration and de-registration process shall be implemented to enable assignment of access rights.',
            category: 'Access Control',
        },
    });

    // 5. Create Unified Controls (Master)
    const iam01 = await prisma.control.create({
        data: {
            controlCode: 'IAM-01',
            title: 'Access Provisioning',
            description: 'Formal user access provisioning process must be in place for all critical systems.',
            category: 'IAM',
            organizationId: org.id,
            ownerId: admin.id,
            status: 'ACTIVE',
            frequency: 'ON_CHANGE',
            automationPossible: true,
        },
    });

    const _log01 = await prisma.control.create({
        data: {
            controlCode: 'LOG-01',
            title: 'Centralized Logging',
            description: 'All critical systems must ship logs to a centralized SIEM.',
            category: 'LOG',
            organizationId: org.id,
            ownerId: admin.id,
            status: 'ACTIVE',
            frequency: 'CONTINUOUS',
            automationPossible: true,
        },
    });
    console.log(`✅ Created Unified Controls: IAM-01 & LOG-01`);

    // 6. Map Unified to Framework Controls
    await prisma.controlFrameworkMapping.create({
        data: {
            controlId: iam01.id,
            frameworkControlId: soc_cc61.id,
        },
    });

    await prisma.controlFrameworkMapping.create({
        data: {
            controlId: iam01.id,
            frameworkControlId: iso_a92.id,
        },
    });
    console.log(`✅ Mapped IAM-01 -> SOC2 CC6.1 & ISO A.9.2`);

    // 7. Seed Evidence (Manual)
    await prisma.evidence.create({
        data: {
            title: 'Q1 Access Review',
            type: 'MANUAL',
            status: 'SUBMITTED',
            controlId: iam01.id,
            organizationId: org.id,
            ownerId: admin.id,
            files: {
                create: {
                    fileName: 'access-review-q1.pdf',
                    fileUrl: 'https://storage.example.com/access-review-q1.pdf',
                    fileSize: 102400,
                    uploadedById: admin.id,
                }
            },
            logs: {
                create: {
                    action: 'COLLECTED',
                    notes: 'Uploaded via Manual Process',
                    actorId: admin.id,
                    actorName: admin.fullName,
                }
            }
        }
    });
    console.log(`✅ Seeded Evidence for IAM-01`);

    // 8. Seed Assets
    await prisma.asset.create({
        data: {
            name: 'Production DB Cluster',
            type: 'DATABASE',
            criticality: 'CRITICAL',
            organizationId: org.id,
            owner: 'DevOps Team',
            controls: {
                create: {
                    controlId: iam01.id
                }
            }
        }
    });
    console.log(`✅ Seeded Asset: Production DB (Linked to IAM-01)`);

    // 9. Seed Risks
    await prisma.risk.create({
        data: {
            title: 'Unauthorized Data Access',
            description: 'Risk of internal or external actors gaining access to sensitive data',
            likelihood: 3,
            impact: 5,
            riskScore: 15,
            status: 'OPEN',
            category: 'Cyber',
            organizationId: org.id,
            owner: admin.id,
            mitigatingControls: {
                create: {
                    controlId: iam01.id
                }
            }
        }
    });
    console.log(`✅ Seeded Risk: Unauthorized Data Access (Linked to IAM-01)`);

    // 10. Seed Policies
    await prisma.policy.create({
        data: {
            name: 'Access Control Policy',
            description: 'Governs access rights and provisioning',
            version: '1.0',
            status: 'PUBLISHED',
            organizationId: org.id,
            createdById: admin.id,
            controls: {
                create: {
                    controlId: iam01.id
                }
            }
        }
    });
    console.log(`✅ Seeded Policy: Access Control Policy (Linked to IAM-01)`);

    console.log('🚀 Seeding Complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
