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
exports.GCPService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let GCPService = class GCPService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validateCredentials(config) {
        try {
            if (!config.projectId || !config.serviceAccountJson) {
                return false;
            }
            return true;
        }
        catch (error) {
            return false;
        }
    }
    async fetchAuditLogs(organizationId, config, options) {
        try {
            const mockLogs = [
                {
                    timestamp: new Date().toISOString(),
                    severity: 'INFO',
                    protoPayload: {
                        methodName: 'storage.buckets.create',
                        resourceName: 'projects/my-project/buckets/security-audit-logs',
                        request: { name: 'security-audit-logs', location: 'US' },
                    },
                    resource: {
                        type: 'gcs_bucket',
                        labels: { bucket_name: 'security-audit-logs', project_id: 'my-project' },
                    },
                },
                {
                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                    severity: 'WARNING',
                    protoPayload: {
                        methodName: 'compute.instances.reset',
                        resourceName: 'projects/my-project/zones/us-central1-a/instances/prod-vm-01',
                        request: { instance: 'prod-vm-01' },
                    },
                    resource: {
                        type: 'gce_instance',
                        labels: { instance_id: '1234567890', zone: 'us-central1-a', project_id: 'my-project' },
                    },
                },
                {
                    timestamp: new Date(Date.now() - 7200000).toISOString(),
                    severity: 'INFO',
                    protoPayload: {
                        methodName: 'compute.firewalls.create',
                        resourceName: 'projects/my-project/global/firewalls/allow-https',
                        request: { name: 'allow-https', allowed: [{ IPProtocol: 'tcp', ports: ['443'] }] },
                    },
                    resource: {
                        type: 'gce_firewall',
                        labels: { project_id: 'my-project' },
                    },
                },
            ];
            return mockLogs;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch GCP Audit Logs: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    async fetchSecurityFindings(organizationId, config) {
        try {
            const mockFindings = [
                {
                    name: 'organizations/123456/sources/456/findings/finding-001',
                    canonical_name: 'projects/my-project/sources/456/findings/finding-001',
                    parent: 'organizations/123456/sources/456',
                    resourceName: 'projects/my-project/buckets/public-data',
                    state: 'ACTIVE',
                    category: 'PUBLIC_BUCKET',
                    createTime: new Date().toISOString(),
                    eventTime: new Date().toISOString(),
                    severity: 'HIGH',
                    description: 'Bucket allows public access',
                    recommendation: 'Remove public access from the bucket',
                },
                {
                    name: 'organizations/123456/sources/456/findings/finding-002',
                    canonical_name: 'projects/my-project/sources/456/findings/finding-002',
                    parent: 'organizations/123456/sources/456',
                    resourceName: 'projects/my-project/zones/us-central1-a/instances/web-server',
                    state: 'ACTIVE',
                    category: 'OS_VULNERABILITY',
                    createTime: new Date(Date.now() - 86400000).toISOString(),
                    eventTime: new Date(Date.now() - 86400000).toISOString(),
                    severity: 'MEDIUM',
                    description: 'Critical security update available',
                    recommendation: 'Apply latest security patches',
                },
                {
                    name: 'organizations/123456/sources/456/findings/finding-003',
                    canonical_name: 'projects/my-project/sources/456/findings/finding-003',
                    parent: 'organizations/123456/sources/456',
                    resourceName: 'projects/my-project',
                    state: 'ACTIVE',
                    category: 'IAM_POLICY',
                    createTime: new Date(Date.now() - 172800000).toISOString(),
                    eventTime: new Date(Date.now() - 172800000).toISOString(),
                    severity: 'CRITICAL',
                    description: 'Service account has excessive permissions',
                    recommendation: 'Apply principle of least privilege',
                },
            ];
            return mockFindings;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch GCP Security findings: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    async fetchCloudArmorPolicies(organizationId, config) {
        try {
            const mockPolicies = [
                {
                    name: 'prod-waf-policy',
                    description: 'Production WAF policy',
                    rules: [
                        { priority: 1000, description: 'Block SQL injection', action: 'deny(403)', match: { versionedExpr: 'SQLi_v33_1' } },
                        { priority: 2000, description: 'Block XSS', action: 'deny(403)', match: { versionedExpr: 'XSS_v33_1' } },
                        { priority: 65535, description: 'Default rule', action: 'allow' },
                    ],
                    creationTimestamp: new Date().toISOString(),
                },
                {
                    name: 'dev-waf-policy',
                    description: 'Development WAF policy',
                    rules: [
                        { priority: 1000, description: 'Logging only', action: 'allow', match: { versionedExpr: 'SQLi_v33_1' } },
                        { priority: 65535, description: 'Default rule', action: 'allow' },
                    ],
                    creationTimestamp: new Date(Date.now() - 2592000000).toISOString(),
                },
            ];
            return mockPolicies;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch Cloud Armor policies: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    mapFindingsToControls(findings) {
        const mappings = [];
        findings.forEach((finding) => {
            const category = finding.category || finding.methodName;
            if (category?.includes('PUBLIC') || category?.includes('public')) {
                mappings.push({
                    controlId: 'A.13.1.1',
                    evidence: JSON.stringify(finding),
                    severity: finding.severity === 'CRITICAL' ? 'critical' : 'warning',
                });
            }
            if (category?.includes('VULNERABILITY') || category?.includes('OS_VULNERABILITY')) {
                mappings.push({
                    controlId: 'A.12.6.1',
                    evidence: JSON.stringify(finding),
                    severity: finding.severity === 'CRITICAL' ? 'critical' : 'warning',
                });
            }
            if (category?.includes('IAM') || category?.includes('compute.firewalls')) {
                mappings.push({
                    controlId: 'A.9.2.1',
                    evidence: JSON.stringify(finding),
                    severity: finding.severity === 'CRITICAL' ? 'critical' : 'info',
                });
            }
            if (category?.includes('audit') || category?.includes('logging') || category?.includes('Audit')) {
                mappings.push({
                    controlId: 'A.12.4.1',
                    evidence: JSON.stringify(finding),
                    severity: 'info',
                });
            }
            if (category?.includes('storage') || category?.includes('bucket')) {
                mappings.push({
                    controlId: 'A.10.1.1',
                    evidence: JSON.stringify(finding),
                    severity: finding.severity === 'HIGH' ? 'warning' : 'info',
                });
            }
        });
        return mappings;
    }
};
exports.GCPService = GCPService;
exports.GCPService = GCPService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GCPService);
//# sourceMappingURL=gcp.service.js.map