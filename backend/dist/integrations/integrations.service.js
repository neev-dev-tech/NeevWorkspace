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
exports.IntegrationsService = void 0;
const common_1 = require("@nestjs/common");
const connect_integration_dto_1 = require("./dto/connect-integration.dto");
const prisma_service_1 = require("../prisma/prisma.service");
const aws_service_1 = require("./aws.service");
const azure_service_1 = require("./azure.service");
const gcp_service_1 = require("./gcp.service");
let IntegrationsService = class IntegrationsService {
    constructor(prisma, awsService, azureService, gcpService) {
        this.prisma = prisma;
        this.awsService = awsService;
        this.azureService = azureService;
        this.gcpService = gcpService;
        this.mockStore = new Map();
    }
    async connect(userId, organizationId, dto) {
        if (dto.provider === connect_integration_dto_1.IntegrationProvider.OUTLOOK) {
            return this.handleOutlookConnection(userId, dto);
        }
        else if (dto.provider === connect_integration_dto_1.IntegrationProvider.ZOOM) {
            return this.handleZoomConnection(userId, dto);
        }
        else if (dto.provider === connect_integration_dto_1.IntegrationProvider.AWS) {
            return this.connectAWSProvider(organizationId, dto);
        }
        else if (dto.provider === connect_integration_dto_1.IntegrationProvider.AZURE) {
            return this.connectAzureProvider(organizationId, dto);
        }
        else if (dto.provider === connect_integration_dto_1.IntegrationProvider.GCP) {
            return this.connectGCPProvider(organizationId, dto);
        }
        throw new common_1.BadRequestException('Unsupported provider');
    }
    async getStatus(userId, organizationId) {
        return {
            outlook: !!this.mockStore.get(`${userId}_outlook`),
            google: true,
            zoom: !!this.mockStore.get(`${userId}_zoom`),
            cloudProviders: await this.getCloudProviderStatus(organizationId),
        };
    }
    async getCloudProviderStatus(organizationId) {
        try {
            const integrations = await this.prisma.integration.findMany({
                where: { organizationId },
                select: { id: true, provider: true, status: true, lastSyncAt: true },
            });
            return integrations.reduce((acc, integration) => {
                acc[integration.provider.toLowerCase()] = {
                    connected: integration.status === 'ACTIVE',
                    lastSync: integration.lastSyncAt,
                };
                return acc;
            }, {});
        }
        catch (error) {
            return { error: 'Failed to fetch cloud provider status' };
        }
    }
    async disconnect(userId, provider) {
        this.mockStore.delete(`${userId}_${provider}`);
        return { success: true };
    }
    async disconnectCloudProvider(organizationId, integrationId) {
        try {
            await this.prisma.integration.update({
                where: { id: integrationId },
                data: { status: 'INACTIVE' },
            });
            return { success: true, message: 'Cloud provider disconnected' };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to disconnect provider: ${error.message}`);
        }
    }
    async syncCloudProvider(organizationId, dto) {
        try {
            const integration = await this.prisma.integration.findUnique({
                where: { id: dto.integrationId },
            });
            if (!integration || integration.organizationId !== organizationId) {
                throw new common_1.BadRequestException('Integration not found');
            }
            const provider = integration.provider.toUpperCase();
            const config = JSON.parse(integration.config || '{}');
            let findings = [];
            if (provider === 'AWS') {
                findings = await this.awsService.fetchCloudTrailLogs(organizationId, config);
                const configSnapshots = await this.awsService.fetchConfigSnapshots(organizationId, config);
                const securityHubFindings = await this.awsService.fetchSecurityHubFindings(organizationId, config);
                findings = [...findings, ...configSnapshots, ...securityHubFindings];
            }
            else if (provider === 'AZURE') {
                findings = await this.azureService.fetchSecurityAssessments(organizationId, config);
                const defenderAlerts = await this.azureService.fetchDefenderAlerts(organizationId, config);
                const policyCompliance = await this.azureService.fetchPolicyCompliance(organizationId, config);
                findings = [...findings, ...defenderAlerts, ...policyCompliance];
            }
            else if (provider === 'GCP') {
                findings = await this.gcpService.fetchAuditLogs(organizationId, config);
                const securityFindings = await this.gcpService.fetchSecurityFindings(organizationId, config);
                const armorPolicies = await this.gcpService.fetchCloudArmorPolicies(organizationId, config);
                findings = [...findings, ...securityFindings, ...armorPolicies];
            }
            const mappedFindings = this.mapFindingsToControls(provider, findings);
            await this.prisma.integration.update({
                where: { id: dto.integrationId },
                data: { lastSyncAt: new Date() },
            });
            return {
                success: true,
                provider,
                findingsCount: findings.length,
                evidenceCount: mappedFindings.length,
                lastSync: new Date(),
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Sync failed: ${error.message}`);
        }
    }
    mapFindingsToControls(provider, findings) {
        let mappings = [];
        switch (provider) {
            case 'AWS':
                mappings = this.awsService.mapFindingsToControls(findings);
                break;
            case 'AZURE':
                mappings = this.azureService.mapFindingsToControls(findings);
                break;
            case 'GCP':
                mappings = this.gcpService.mapFindingsToControls(findings);
                break;
        }
        return mappings;
    }
    async connectAWSProvider(organizationId, dto) {
        if (!dto.awsConfig) {
            throw new common_1.BadRequestException('AWS configuration is required');
        }
        const isValid = await this.awsService.validateCredentials(dto.awsConfig);
        if (!isValid) {
            throw new common_1.BadRequestException('Invalid AWS credentials');
        }
        const integration = await this.prisma.integration.upsert({
            where: { organizationId_provider: { organizationId, provider: 'AWS' } },
            create: {
                organizationId,
                provider: 'AWS',
                name: dto.name || 'AWS Cloud Integration',
                config: JSON.stringify(dto.awsConfig),
                status: 'ACTIVE',
            },
            update: {
                config: JSON.stringify(dto.awsConfig),
                status: 'ACTIVE',
                name: dto.name || 'AWS Cloud Integration',
            },
        });
        return {
            status: 'CONNECTED',
            provider: 'AWS',
            integrationId: integration.id,
            region: dto.awsConfig.region,
        };
    }
    async connectAzureProvider(organizationId, dto) {
        if (!dto.azureConfig) {
            throw new common_1.BadRequestException('Azure configuration is required');
        }
        const isValid = await this.azureService.validateCredentials(dto.azureConfig);
        if (!isValid) {
            throw new common_1.BadRequestException('Invalid Azure credentials');
        }
        const integration = await this.prisma.integration.upsert({
            where: { organizationId_provider: { organizationId, provider: 'AZURE' } },
            create: {
                organizationId,
                provider: 'AZURE',
                name: dto.name || 'Azure Cloud Integration',
                config: JSON.stringify(dto.azureConfig),
                status: 'ACTIVE',
            },
            update: {
                config: JSON.stringify(dto.azureConfig),
                status: 'ACTIVE',
                name: dto.name || 'Azure Cloud Integration',
            },
        });
        return {
            status: 'CONNECTED',
            provider: 'AZURE',
            integrationId: integration.id,
            subscriptionId: dto.azureConfig.subscriptionId,
        };
    }
    async connectGCPProvider(organizationId, dto) {
        if (!dto.gcpConfig) {
            throw new common_1.BadRequestException('GCP configuration is required');
        }
        const isValid = await this.gcpService.validateCredentials(dto.gcpConfig);
        if (!isValid) {
            throw new common_1.BadRequestException('Invalid GCP credentials');
        }
        const integration = await this.prisma.integration.upsert({
            where: { organizationId_provider: { organizationId, provider: 'GCP' } },
            create: {
                organizationId,
                provider: 'GCP',
                name: dto.name || 'GCP Cloud Integration',
                config: JSON.stringify(dto.gcpConfig),
                status: 'ACTIVE',
            },
            update: {
                config: JSON.stringify(dto.gcpConfig),
                status: 'ACTIVE',
                name: dto.name || 'GCP Cloud Integration',
            },
        });
        return {
            status: 'CONNECTED',
            provider: 'GCP',
            integrationId: integration.id,
            projectId: dto.gcpConfig.projectId,
        };
    }
    async handleOutlookConnection(userId, dto) {
        console.log(`[Integrations] connecting Outlook for ${userId} with code ${dto.authCode}`);
        this.mockStore.set(`${userId}_outlook`, {
            connected: true,
            email: 'user@example.com',
            accessToken: 'mock_token_' + Date.now()
        });
        return { status: 'CONNECTED', provider: 'outlook', email: 'user@example.com' };
    }
    async handleZoomConnection(userId, dto) {
        console.log(`[Integrations] connecting Zoom for ${userId}`);
        this.mockStore.set(`${userId}_zoom`, { connected: true });
        return { status: 'CONNECTED', provider: 'zoom' };
    }
};
exports.IntegrationsService = IntegrationsService;
exports.IntegrationsService = IntegrationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        aws_service_1.AWSService,
        azure_service_1.AzureService,
        gcp_service_1.GCPService])
], IntegrationsService);
//# sourceMappingURL=integrations.service.js.map