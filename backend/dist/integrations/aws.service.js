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
exports.AWSService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AWSService = class AWSService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validateCredentials(config) {
        try {
            if (!config.accessKeyId || !config.secretAccessKey || !config.region) {
                return false;
            }
            return true;
        }
        catch {
            return false;
        }
    }
    async fetchCloudTrailLogs(_organizationId, _config, _options) {
        try {
            const mockLogs = [
                {
                    eventId: 'evt-001',
                    eventTime: new Date().toISOString(),
                    eventName: 'CreateSecurityGroup',
                    eventSource: 'ec2.amazonaws.com',
                    sourceIPAddress: '10.0.0.1',
                    userAgent: 'aws-cli/2.0.0',
                    requestParameters: { groupDescription: 'Web tier', vpcId: 'vpc-123' },
                },
                {
                    eventId: 'evt-002',
                    eventTime: new Date(Date.now() - 3600000).toISOString(),
                    eventName: 'PutBucketEncryption',
                    eventSource: 's3.amazonaws.com',
                    sourceIPAddress: '192.168.1.1',
                    userAgent: 'aws-cli/2.0.0',
                    requestParameters: { bucketName: 'my-data-bucket' },
                },
                {
                    eventId: 'evt-003',
                    eventTime: new Date(Date.now() - 7200000).toISOString(),
                    eventName: 'AuthorizeSecurityGroupIngress',
                    eventSource: 'ec2.amazonaws.com',
                    sourceIPAddress: '10.0.0.1',
                    userAgent: 'aws-console',
                    requestParameters: { groupId: 'sg-123', cidrIp: '0.0.0.0/0', fromPort: 443, toPort: 443 },
                },
            ];
            return mockLogs;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch CloudTrail logs: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async fetchConfigSnapshots(_organizationId, _config) {
        try {
            const mockSnapshots = [
                {
                    configurationItemType: 'AWS::EC2::SecurityGroup',
                    resourceId: 'sg-123',
                    resourceName: 'default',
                    configuration: {
                        groupId: 'sg-123',
                        groupName: 'default',
                        vpcId: 'vpc-123',
                        ipPermissions: [
                            { ipProtocol: 'tcp', fromPort: 443, toPort: 443, ipRanges: [{ cidrIp: '0.0.0.0/0' }] },
                        ],
                    },
                    complianceType: 'COMPLIANT',
                },
                {
                    configurationItemType: 'AWS::S3::Bucket',
                    resourceId: 'my-data-bucket',
                    resourceName: 'my-data-bucket',
                    configuration: {
                        bucketName: 'my-data-bucket',
                        versioningStatus: 'Enabled',
                        serverSideEncryptionConfiguration: {
                            Rules: [{ ApplyServerSideEncryptionByDefault: { SSEAlgorithm: 'AES256' } }],
                        },
                        publicAccessBlockConfiguration: { BlockPublicAcls: true },
                    },
                    complianceType: 'COMPLIANT',
                },
            ];
            return mockSnapshots;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch Config snapshots: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async fetchSecurityHubFindings(_organizationId, _config) {
        try {
            const mockFindings = [
                {
                    Id: 'finding-001',
                    Title: 'IAM root account access key present',
                    Severity: { Label: 'CRITICAL' },
                    Type: 'Software and Configuration Checks/AWS Security Best Practices',
                    Status: 'NEW',
                    RecordState: 'ACTIVE',
                    FirstObservedAt: new Date().toISOString(),
                    LastObservedAt: new Date().toISOString(),
                },
                {
                    Id: 'finding-002',
                    Title: 'EC2 instance has public IP and open SSH access',
                    Severity: { Label: 'HIGH' },
                    Type: 'Software and Configuration Checks/AWS Security Best Practices',
                    Status: 'NEW',
                    RecordState: 'ACTIVE',
                },
            ];
            return mockFindings;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to fetch Security Hub findings: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    mapFindingsToControls(findings) {
        const mappings = [];
        findings.forEach((finding) => {
            const eventName = finding.eventName;
            const title = finding.Title;
            const severity = finding.Severity;
            if (eventName === 'PutBucketEncryption' || title?.includes('encryption')) {
                mappings.push({
                    controlId: 'A.10.1.1',
                    evidence: JSON.stringify(finding),
                    severity: 'info',
                });
            }
            if (eventName === 'AuthorizeSecurityGroupIngress' || title?.includes('open SSH')) {
                mappings.push({
                    controlId: 'A.13.1.1',
                    evidence: JSON.stringify(finding),
                    severity: severity?.Label === 'CRITICAL' ? 'critical' : 'warning',
                });
            }
            if (eventName === 'CreateSecurityGroup') {
                mappings.push({
                    controlId: 'A.13.1.3',
                    evidence: JSON.stringify(finding),
                    severity: 'info',
                });
            }
            if (title?.includes('root account')) {
                mappings.push({
                    controlId: 'A.9.2.1',
                    evidence: JSON.stringify(finding),
                    severity: 'critical',
                });
            }
        });
        return mappings;
    }
};
exports.AWSService = AWSService;
exports.AWSService = AWSService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AWSService);
//# sourceMappingURL=aws.service.js.map