"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AzureService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AzureService = class AzureService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validateCredentials(config) {
        try {
            if (!config.tenantId || !config.clientId || !config.clientSecret || !config.subscriptionId) {
                return false;
            }
            return true;
        }
        catch (error) {
            return false;
        }
    }
    async fetchSecurityAssessments(organizationId, config) {
        try {
            const mockAssessments = [
                {
                    id: '/subscriptions/sub-123/resourceGroups/rg-prod/assessments/vm-hardening',
                    type: 'Microsoft.Security/assessments',
                    name: 'VM hardening assessment',
                    displayName: 'VMs should have hardening applied',
                    status: { code: 'Healthy' },
                    resourceDetails: {
                        Source: 'Azure',
                        Id: '/subscriptions/sub-123/resourceGroups/rg-prod/providers/Microsoft.Compute/virtualMachines/prod-vm-01',
                    },
                    severity: 'Low',
                },
                {
                    id: '/subscriptions/sub-123/resourceGroups/rg-prod/assessments/sql-encryption',
                    type: 'Microsoft.Security/assessments',
                    name: 'SQL DB encryption assessment',
                    displayName: 'SQL databases should have Transparent Data Encryption enabled',
                    status: { code: 'Unhealthy' },
                    resourceDetails: {
                        Source: 'Azure',
                        Id: '/subscriptions/sub-123/resourceGroups/rg-prod/providers/Microsoft.Sql/servers/prod-sqlserver/databases/proddb',
                    },
                    severity: 'High',
                },
                {
                    id: '/subscriptions/sub-123/resourceGroups/rg-prod/assessments/keyvault-access',
                    type: 'Microsoft.Security/assessments',
                    name: 'Key Vault access assessment',
                    displayName: 'Key Vault access logs should be enabled',
                    status: { code: 'Healthy' },
                    resourceDetails: {
                        Source: 'Azure',
                        Id: '/subscriptions/sub-123/resourceGroups/rg-prod/providers/Microsoft.KeyVault/vaults/prod-kv',
                    },
                    severity: 'Medium',
                },
            ];
            return mockAssessments;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch Azure assessments: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    async fetchDefenderAlerts(organizationId, config) {
        try {
            const mockAlerts = [
                {
                    id: '/subscriptions/sub-123/providers/Microsoft.Security/securityAlerts/alert-001',
                    type: 'Microsoft.Security/securityAlerts',
                    name: 'Possible reconnaissance activity',
                    displayName: 'Suspicious brute force activity detected',
                    status: 'Active',
                    severity: 'High',
                    timeGenerated: new Date(Date.now() - 86400000).toISOString(),
                    entities: [
                        { type: 'ip', value: '192.168.1.100' },
                        { type: 'dns', value: 'suspicious-domain.com' },
                    ],
                },
                {
                    id: '/subscriptions/sub-123/providers/Microsoft.Security/securityAlerts/alert-002',
                    type: 'Microsoft.Security/securityAlerts',
                    name: 'Suspicious Azure AD activity',
                    displayName: 'Unusual sign-in from an impossible location',
                    status: 'Active',
                    severity: 'Medium',
                    timeGenerated: new Date().toISOString(),
                    entities: [
                        { type: 'account', value: 'user@company.onmicrosoft.com' },
                        { type: 'ip', value: '203.0.113.45' },
                    ],
                },
            ];
            return mockAlerts;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch Defender alerts: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    async fetchPolicyCompliance(organizationId, config) {
        try {
            const mockCompliance = [
                {
                    policyName: 'Require storage accounts to use HTTPS',
                    policyId: 'policy-https-storage',
                    complianceState: 'Compliant',
                    resourcesCount: { compliant: 8, nonCompliant: 0 },
                    lastEvaluatedTime: new Date().toISOString(),
                },
                {
                    policyName: 'Require encryption on SQL databases',
                    policyId: 'policy-sql-encryption',
                    complianceState: 'NonCompliant',
                    resourcesCount: { compliant: 3, nonCompliant: 2 },
                    lastEvaluatedTime: new Date().toISOString(),
                },
                {
                    policyName: 'Require key vault soft delete',
                    policyId: 'policy-kv-softdelete',
                    complianceState: 'Compliant',
                    resourcesCount: { compliant: 5, nonCompliant: 0 },
                    lastEvaluatedTime: new Date().toISOString(),
                },
            ];
            return mockCompliance;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch Azure Policy compliance: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    mapFindingsToControls(assessments) {
        const mappings = [];
        assessments.forEach((assessment) => {
            const name = assessment.displayName || assessment.name;
            if (name?.includes('encryption')) {
                mappings.push({
                    controlId: 'A.10.1.1',
                    evidence: JSON.stringify(assessment),
                    severity: 'info',
                });
            }
            if (name?.includes('hardening') || name?.includes('patch')) {
                mappings.push({
                    controlId: 'A.12.6.1',
                    evidence: JSON.stringify(assessment),
                    severity: assessment.severity === 'High' ? 'warning' : 'info',
                });
            }
            if (name?.includes('access') || name?.includes('RBAC')) {
                mappings.push({
                    controlId: 'A.9.2.1',
                    evidence: JSON.stringify(assessment),
                    severity: assessment.severity === 'High' ? 'critical' : 'info',
                });
            }
            if (name?.includes('audit') || name?.includes('logging')) {
                mappings.push({
                    controlId: 'A.12.4.1',
                    evidence: JSON.stringify(assessment),
                    severity: 'info',
                });
            }
        });
        return mappings;
    }
};
exports.AzureService = AzureService;
exports.AzureService = AzureService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AzureService);
//# sourceMappingURL=azure.service.js.map