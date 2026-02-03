import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

console.log('DEBUG: DATABASE_URL is', process.env.DATABASE_URL);

const prisma = new PrismaClient({
    log: ['info', 'warn', 'error'],
});

const SystemRole = {
    PLATFORM_ADMIN: 'PLATFORM_ADMIN',
    ORG_ADMIN: 'ORG_ADMIN',
    CONTROL_OWNER: 'CONTROL_OWNER',
    INTERNAL_AUDITOR: 'INTERNAL_AUDITOR',
    EXTERNAL_AUDITOR: 'EXTERNAL_AUDITOR',
    READ_ONLY_VIEWER: 'READ_ONLY_VIEWER',
};

const ControlStatus = {
    DRAFT: 'DRAFT',
    PENDING_EVIDENCE: 'PENDING_EVIDENCE',
    EVIDENCE_SUBMITTED: 'EVIDENCE_SUBMITTED',
    INTERNAL_REVIEW: 'INTERNAL_REVIEW',
    INTERNAL_APPROVED: 'INTERNAL_APPROVED',
    EXTERNAL_REVIEW: 'EXTERNAL_REVIEW',
};

async function main() {
    console.log('🌱 Starting comprehensive seed...');

    // ========================================
    // 1. CLEAN UP ALL TABLES
    // ========================================
    console.log('🧹 Cleaning up existing data...');
    // Delete in reverse order of foreign key dependencies
    await prisma.reviewComment.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.policyAttestation.deleteMany();
    await prisma.riskControlMapping.deleteMany();
    await prisma.policyControlMapping.deleteMany();
    await prisma.evidenceControlMap.deleteMany();
    await prisma.evidence.deleteMany();
    await prisma.evidenceTask.deleteMany();
    await prisma.finding.deleteMany();
    await prisma.exception.deleteMany();
    await prisma.assetControlMapping.deleteMany();
    await prisma.automationCheck.deleteMany();
    await prisma.complianceCheck.deleteMany();
    await prisma.controlStatus.deleteMany();
    await prisma.controlFrameworkMapping.deleteMany();
    await prisma.integration.deleteMany();
    await prisma.control.deleteMany();
    await prisma.risk.deleteMany();
    await prisma.auditEvidence.deleteMany();
    await prisma.audit.deleteMany();
    await prisma.policy.deleteMany();
    await prisma.frameworkControl.deleteMany();
    await prisma.framework.deleteMany();
    await prisma.user.deleteMany();
    await prisma.organization.deleteMany();

    // ========================================
    // 2. CREATE ORGANIZATIONS
    // ========================================
    console.log('🏢 Creating organizations...');

    const auditFirm = await prisma.organization.create({
        data: {
            name: 'TrustGuard Auditors LLC',
            type: 'AUDIT_FIRM',
            domain: 'trustguard.com',
        },
    });

    const clientOrg = await prisma.organization.create({
        data: {
            id: '11111111-1111-1111-1111-111111111111',
            name: 'Acme Corp',
            type: 'CLIENT',
            domain: 'acme.com',
        },
    });

    // ========================================
    // 3.5. CREATE FRAMEWORKS
    // ========================================
    console.log('📚 Creating frameworks...');

    const frameworksData = [
        { name: 'ISO_27001', version: '2022' },
        { name: 'SOC2_CC6', version: '2024' },
        { name: 'SOC2_CC1', version: '2024' },
        { name: 'SOC2_A1', version: '2024' },
        { name: 'SOC2_CC8', version: '2024' },
        { name: 'SOC2_CC7', version: '2024' },
        { name: 'PCI_DSS', version: '4.0' },
        { name: 'HIPAA', version: '2023' },
    ];

    const frameworks: Record<string, string> = {};
    for (const f of frameworksData) {
        const framework = await prisma.framework.create({
            data: {
                name: f.name,
                version: f.version,
                organizationId: clientOrg.id,
            },
        });
        frameworks[f.name] = framework.id;
    }

    // ========================================
    // 4. CREATE USERS
    // ========================================
    console.log('👥 Creating users...');

    const _admin = await prisma.user.create({
        data: {
            id: '22222222-2222-2222-2222-222222222222',
            email: 'admin@acme.com',
            fullName: 'Alice Admin',
            role: SystemRole.ORG_ADMIN,
            organizationId: clientOrg.id,
        },
    });

    const owner = await prisma.user.create({
        data: {
            email: 'bob@acme.com',
            fullName: 'Bob Owner',
            role: SystemRole.CONTROL_OWNER,
            organizationId: clientOrg.id,
        },
    });

    const _internalAuditor = await prisma.user.create({
        data: {
            email: 'carol@acme.com',
            fullName: 'Carol Auditor',
            role: SystemRole.INTERNAL_AUDITOR,
            organizationId: clientOrg.id,
        },
    });

    const _externalAuditor = await prisma.user.create({
        data: {
            email: 'dave@trustguard.com',
            fullName: 'Dave Auditor',
            role: SystemRole.EXTERNAL_AUDITOR,
            organizationId: auditFirm.id,
        },
    });

    const _viewer = await prisma.user.create({
        data: {
            email: 'eve@acme.com',
            fullName: 'Eve Viewer',
            role: SystemRole.READ_ONLY_VIEWER,
            organizationId: clientOrg.id,
        },
    });

    // Create the Founder account for the user
    await prisma.user.create({
        data: {
            email: 'founder@neev.com',
            fullName: 'Neev Founder',
            role: SystemRole.ORG_ADMIN,
            organizationId: clientOrg.id,
        },
    });

    // ========================================
    // 5. CREATE CONTROLS
    // ========================================
    console.log('🎛️ Creating controls...');

    const controlsData = [
        { controlId: 'AC-01', title: 'Access Control Policy', description: 'Access control policy is established, documented, and reviewed annually.', frameworks: ['ISO_27001', 'SOC2_CC6'], status: ControlStatus.INTERNAL_APPROVED },
        { controlId: 'AC-02', title: 'User Registration & Deregistration', description: 'Formal user registration and de-registration process with documented workflow.', frameworks: ['ISO_27001', 'SOC2_CC6'], status: ControlStatus.EVIDENCE_SUBMITTED },
        { controlId: 'AC-03', title: 'Privileged Access Management', description: 'Privileged access rights are restricted and controlled.', frameworks: ['ISO_27001', 'SOC2_CC6', 'PCI_DSS'], status: ControlStatus.DRAFT },
        { controlId: 'HR-01', title: 'Background Verification', description: 'Background checks on all candidates for employment.', frameworks: ['ISO_27001', 'SOC2_CC1'], status: ControlStatus.INTERNAL_APPROVED },
        { controlId: 'HR-02', title: 'Security Awareness Training', description: 'Regular security awareness training for all employees.', frameworks: ['ISO_27001', 'SOC2_CC1', 'HIPAA'], status: ControlStatus.PENDING_EVIDENCE },
        { controlId: 'OPS-01', title: 'Data Backup', description: 'Regular backup copies of information and tested for restoration.', frameworks: ['ISO_27001', 'SOC2_A1'], status: ControlStatus.EXTERNAL_REVIEW },
        { controlId: 'OPS-02', title: 'Change Management', description: 'Changes to systems are controlled through a formal change management process.', frameworks: ['ISO_27001', 'SOC2_CC8'], status: ControlStatus.DRAFT },
        { controlId: 'SEC-01', title: 'Encryption at Rest', description: 'All sensitive data is encrypted at rest using strong encryption.', frameworks: ['ISO_27001', 'SOC2_CC6', 'PCI_DSS', 'HIPAA'], status: ControlStatus.INTERNAL_APPROVED },
        { controlId: 'SEC-02', title: 'Encryption in Transit', description: 'All data in transit is encrypted using TLS 1.2 or higher.', frameworks: ['ISO_27001', 'SOC2_CC6', 'PCI_DSS'], status: ControlStatus.INTERNAL_APPROVED },
        { controlId: 'INC-01', title: 'Incident Response', description: 'Documented incident response procedures with regular testing.', frameworks: ['ISO_27001', 'SOC2_CC7', 'HIPAA'], status: ControlStatus.EVIDENCE_SUBMITTED },
    ];

    const controls = [];
    for (const c of controlsData) {
        // Map controlId to controlCode and extract frameworks
        const { controlId, frameworks: frameworkNames, ...rest } = c;
        const control = await prisma.control.create({
            data: {
                ...rest,
                controlCode: controlId,
                organizationId: clientOrg.id,
                ownerId: owner.id
            },
        });

        controls.push(control);

        // CREATE FRAMEWORK MAPPINGS
        if (frameworkNames && frameworkNames.length > 0) {
            for (const fwName of frameworkNames) {
                const fwId = frameworks[fwName];
                if (fwId) {
                    // 1. Create FrameworkControl (representing the requirement in that framework)
                    // In a real app, these would be pre-seeded separately, but here we mirror the internal control
                    const fwControl = await prisma.frameworkControl.create({
                        data: {
                            code: controlId, // Using same code for simplicity
                            title: rest.title,
                            description: rest.description,
                            frameworkId: fwId,
                        },
                    });

                    // 2. Map Internal Control -> Framework Control
                    await prisma.controlFrameworkMapping.create({
                        data: {
                            controlId: control.id,
                            frameworkControlId: fwControl.id,
                        },
                    });
                }
            }
        }
    }

    // ========================================
    // 6. CREATE POLICIES
    // ========================================
    console.log('📜 Creating policies...');

    const policiesData = [
        { name: 'Information Security Policy', content: 'Comprehensive information security policy document', version: '3.0' },
        { name: 'Acceptable Use Policy', content: 'Policy for acceptable use of IT resources', version: '2.1' },
        { name: 'Data Classification Policy', content: 'Guidelines for classifying and handling data', version: '2.0' },
        { name: 'Incident Response Policy', content: 'Procedures for responding to security incidents', version: '1.5' },
        { name: 'Business Continuity Policy', content: 'Business continuity and disaster recovery procedures', version: '2.0' },
        { name: 'Vendor Management Policy', content: 'Third-party vendor assessment and management', version: '1.0' },
    ];

    for (const p of policiesData) {
        await prisma.policy.create({
            data: { ...p, organizationId: clientOrg.id },
        });
    }

    // ========================================
    // 7. CREATE RISKS
    // ========================================
    console.log('⚠️ Creating risks...');

    const risksData = [
        { title: 'Unauthorized access to sensitive systems', description: 'R-01', likelihood: 4, impact: 5, category: 'Operational' },
        { title: 'Data loss due to backup failure', description: 'R-02', likelihood: 2, impact: 5, category: 'Operational' },
        { title: 'Phishing attack leading to credential theft', description: 'R-03', likelihood: 5, impact: 4, category: 'Cyber' },
        { title: 'Third-party vendor data breach', description: 'R-04', likelihood: 3, impact: 4, category: 'Cyber' },
        { title: 'Ransomware infection', description: 'R-05', likelihood: 3, impact: 5, category: 'Cyber' },
        { title: 'Non-compliance with GDPR', description: 'R-06', likelihood: 2, impact: 4, category: 'Legal' },
        { title: 'Insider threat - malicious employee', description: 'R-07', likelihood: 2, impact: 5, category: 'Operational' },
        { title: 'DDoS attack on public services', description: 'R-08', likelihood: 3, impact: 3, category: 'Cyber' },
    ];

    for (const r of risksData) {
        const riskScore = r.impact * r.likelihood;
        await prisma.risk.create({
            data: {
                title: r.title,
                description: r.description,
                likelihood: r.likelihood,
                impact: r.impact,
                riskScore,
                category: r.category,
                level: riskScore >= 18 ? 'CRITICAL' : riskScore >= 12 ? 'HIGH' : riskScore >= 6 ? 'MEDIUM' : 'LOW',
                organizationId: clientOrg.id,
                owner: owner.id,
            },
        });
    }

    // ========================================
    // 8. SKIP VENDORS (not in root schema)
    // ========================================
    // Vendors are only in backend schema, skipping here

    // ========================================
    // 9. CREATE INTEGRATIONS
    // ========================================
    console.log('🔌 Creating integrations...');

    const integrationsData = [
        { name: 'AWS', provider: 'Amazon', status: 'CONNECTED' },
        { name: 'GitHub', provider: 'GitHub', status: 'CONNECTED' },
        { name: 'Google Workspace', provider: 'Google', status: 'CONNECTED' },
        { name: 'Okta', provider: 'Okta', status: 'DISCONNECTED' },
        { name: 'Jira', provider: 'Atlassian', status: 'DISCONNECTED' },
    ];

    for (const i of integrationsData) {
        await prisma.integration.create({
            data: {
                ...i,
                organizationId: clientOrg.id,
                lastSyncAt: i.status === 'CONNECTED' ? new Date() : null,
            },
        });
    }

    // ========================================
    // 10. CREATE EVIDENCE TASKS
    // ========================================
    console.log('📋 Creating evidence tasks...');

    const evidenceTasksData = [
        { title: 'Upload Q1 access review results', status: 'PENDING', dueDate: new Date('2026-02-15') },
        { title: 'Collect penetration test report', status: 'PENDING', dueDate: new Date('2026-02-28') },
        { title: 'AWS security configuration scan', status: 'APPROVED', dueDate: new Date('2026-01-31') },
        { title: 'GitHub repository access audit', status: 'SUBMITTED', dueDate: new Date('2026-01-31') },
        { title: 'Employee training completion report', status: 'PENDING', dueDate: new Date('2026-01-15') },
        { title: 'Data privacy impact assessment', status: 'PENDING', dueDate: new Date('2026-03-01') },
    ];

    for (const e of evidenceTasksData) {
        await prisma.evidenceTask.create({
            data: {
                ...e,
                organizationId: clientOrg.id,
            },
        });
    }

    // ========================================
    // 11. SKIP AUTOMATED TESTS (not in root schema)
    // ========================================
    // Automated tests are only in backend schema, skipping here

    // ========================================
    // 12. CREATE AUDITS
    // ========================================
    // ========================================
    // 12. CREATE AUDITS
    // ========================================
    console.log('🔍 Creating audits...');

    const auditsData = [
        { title: 'SOC 2 Type II Certification 2026', frameworkId: frameworks['SOC2_CC6'], status: 'FIELDWORK', auditorName: 'TrustGuard Auditors', startDate: new Date('2026-01-01') },
        { title: 'ISO 27001 Internal Readiness', frameworkId: frameworks['ISO_27001'], status: 'PLANNING', startDate: new Date('2026-02-01') },
        { title: 'HIPAA Gap Assessment', frameworkId: frameworks['HIPAA'], status: 'COMPLETED', startDate: new Date('2025-10-01'), endDate: new Date('2025-12-15') },
        { title: 'PCI DSS Surveillance', frameworkId: frameworks['PCI_DSS'], status: 'PLANNING', startDate: new Date('2026-03-01') },
    ];

    for (const a of auditsData) {
        await prisma.audit.create({
            data: {
                ...a,
                organizationId: clientOrg.id,
            },
        });
    }

    // ========================================
    // 13. SKIP VAULT DOCUMENTS (not in root schema)
    // ========================================
    // Vault documents are only in backend schema, skipping here

    // ========================================
    // DONE
    // ========================================
    console.log('');
    console.log('✅ Comprehensive seeding complete!');
    console.log('');
    console.log('📊 Summary:');
    console.log(`   Organizations: 2`);
    console.log(`   Users: 5`);
    console.log(`   Frameworks: ${Object.keys(frameworks).length}`);
    console.log(`   Controls: ${controlsData.length}`);
    console.log(`   Policies: ${policiesData.length}`);
    console.log(`   Risks: ${risksData.length}`);
    console.log(`   Integrations: ${integrationsData.length}`);
    console.log(`   Evidence Tasks: ${evidenceTasksData.length}`);
    console.log(`   Audits: ${auditsData.length}`);
    console.log('');
    console.log('🔑 Login credentials:');
    console.log('   Admin: admin@acme.com');
    console.log('   Owner: bob@acme.com');
    console.log('   Internal Auditor: carol@acme.com');
    console.log('   External Auditor: dave@trustguard.com');
    console.log('   Viewer: eve@acme.com');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
