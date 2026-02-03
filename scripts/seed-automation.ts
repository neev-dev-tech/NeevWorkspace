import { prisma } from '../src/lib/db';

// Compliance Automation Mapping
// Source: Step 2 Design

interface AutomationCheckSeed {
    type: string;
    source: string;
    evidenceType: string;
    apiEndpoint?: string;
    checkFrequency?: string;
    status: string;
}

const AUTOMATION_MAPPINGS: { controlId: string; checks: AutomationCheckSeed[] }[] = [
    // --- IAM Automation ---
    {
        controlId: 'IAM-02', // MFA Enforcement
        checks: [
            {
                type: 'API',
                source: 'Entra ID',
                evidenceType: 'Conditional Access Policy',
                apiEndpoint: '/policies/conditionalAccess',
                status: 'PASS' // Simulated initial status
            },
            {
                type: 'API',
                source: 'Okta',
                evidenceType: 'MFA Enrollment Policy',
                apiEndpoint: '/api/v1/policies',
                status: 'PASS'
            },
            {
                type: 'API',
                source: 'AWS',
                evidenceType: 'IAM User MFA Status',
                apiEndpoint: 'iam:GetAccountSummary',
                status: 'PARTIAL' // Simulated
            }
        ]
    },
    {
        controlId: 'IAM-01', // Least Privilege
        checks: [
            {
                type: 'API',
                source: 'Entra ID',
                evidenceType: 'Privileged Role Assignments',
                apiEndpoint: '/directoryRoles',
                status: 'PASS'
            },
            {
                type: 'AGENT',
                source: 'Linux Agent',
                evidenceType: 'Sudoers Config',
                checkFrequency: 'DAILY',
                status: 'PASS'
            }
        ]
    },
    {
        controlId: 'IAM-03', // Access Reviews
        checks: [
            {
                type: 'API',
                source: 'Entra ID',
                evidenceType: 'Access Review Campaigns',
                apiEndpoint: '/identityGovernance/accessReviews',
                status: 'FAIL' // Simulated fail to show variety
            }
        ]
    },
    {
        controlId: 'IAM-05', // LAPS
        checks: [
            {
                type: 'API',
                source: 'Intune',
                evidenceType: 'LAPS Policy',
                status: 'PASS'
            },
            {
                type: 'AGENT',
                source: 'Windows Agent',
                evidenceType: 'Local Admin Password Age',
                status: 'PASS'
            }
        ]
    },

    // --- Network Automation ---
    {
        controlId: 'NET-01', // Firewalls
        checks: [
            {
                type: 'API',
                source: 'AWS',
                evidenceType: 'Security Group Rules',
                status: 'PASS'
            },
            {
                type: 'AGENT',
                source: 'Linux Agent',
                evidenceType: 'UFW Status',
                status: 'PASS'
            }
        ]
    },

    // --- Vulnerability Automation ---
    {
        controlId: 'VUL-01', // Scanning
        checks: [
            {
                type: 'API',
                source: 'Defender',
                evidenceType: 'Device Vulnerability Report',
                status: 'PARTIAL'
            }
        ]
    },
    {
        controlId: 'VUL-02', // Patching
        checks: [
            {
                type: 'API',
                source: 'Intune',
                evidenceType: 'Windows Update Ring Status',
                status: 'PASS'
            },
            {
                type: 'AGENT',
                source: 'Linux Agent',
                evidenceType: 'APT/YUM Update Status',
                status: 'FAIL'
            }
        ]
    },

    // --- Logging ---
    {
        controlId: 'LOG-01', // Central Logging
        checks: [
            {
                type: 'API',
                source: 'AWS',
                evidenceType: 'CloudTrail Configuration',
                status: 'PASS'
            },
            {
                type: 'API',
                source: 'Splunk',
                evidenceType: 'Index Status',
                status: 'PASS'
            }
        ]
    }
];

async function main() {
    console.log('🚀 Seeding Compliance Automation...');

    const orgs = await prisma.organization.findMany();
    if (orgs.length === 0) {
        console.error('❌ No organizations found.');
        return;
    }

    for (const org of orgs) {
        console.log(`Processing Org: ${org.name}`);

        for (const mapping of AUTOMATION_MAPPINGS) {
            // Find the control first
            const control = await prisma.control.findFirst({
                where: {
                    organizationId: org.id,
                    controlCode: mapping.controlId
                }
            });

            if (!control) {
                console.warn(`⚠️ Control ${mapping.controlId} not found for org ${org.name}. Skipping.`);
                continue;
            }

            console.log(`  Linking Automation for ${mapping.controlId}...`);

            // Creates compliance checks
            for (const check of mapping.checks) {
                // Check if already exists to avoid dupes on re-run
                const existing = await prisma.complianceCheck.findFirst({
                    where: {
                        controlId: control.id,
                        source: check.source,
                        evidenceType: check.evidenceType
                    }
                });

                if (existing) {
                    await prisma.complianceCheck.update({
                        where: { id: existing.id },
                        data: {
                            status: check.status,
                            type: check.type,
                            apiEndpoint: check.apiEndpoint,
                            checkFrequency: check.checkFrequency || 'DAILY',
                            lastRunAt: new Date()
                        }
                    });
                } else {
                    await prisma.complianceCheck.create({
                        data: {
                            controlId: control.id,
                            type: check.type,
                            source: check.source,
                            evidenceType: check.evidenceType,
                            apiEndpoint: check.apiEndpoint,
                            checkFrequency: check.checkFrequency || 'DAILY',
                            status: check.status,
                            lastRunAt: new Date()
                        }
                    });
                }
            }

            // Update Control Status based on checks
            // Simple logic: If any check FAIL -> FAIL. If any PARTIAL -> PARTIAL. Else PASS.
            // Status updates removed


        }
    }

    console.log('✅ Automation Seeding Complete!');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
