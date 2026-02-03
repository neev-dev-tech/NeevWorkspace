import { Injectable, BadRequestException } from '@nestjs/common';
import { ConnectIntegrationDto, IntegrationProvider, SyncIntegrationDto } from './dto/connect-integration.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AWSService } from './aws.service';
import { AzureService } from './azure.service';
import { GCPService } from './gcp.service';

@Injectable()
export class IntegrationsService {
    private mockStore = new Map<string, any>();

    constructor(
        private prisma: PrismaService,
        private awsService: AWSService,
        private azureService: AzureService,
        private gcpService: GCPService,
    ) {}

    async connect(userId: string, organizationId: string, dto: ConnectIntegrationDto) {
        // Handle communication integrations
        if (dto.provider === IntegrationProvider.OUTLOOK) {
            return this.handleOutlookConnection(userId, dto);
        } else if (dto.provider === IntegrationProvider.ZOOM) {
            return this.handleZoomConnection(userId, dto);
        }
        // Handle cloud provider integrations
        else if (dto.provider === IntegrationProvider.AWS) {
            return this.connectAWSProvider(organizationId, dto);
        } else if (dto.provider === IntegrationProvider.AZURE) {
            return this.connectAzureProvider(organizationId, dto);
        } else if (dto.provider === IntegrationProvider.GCP) {
            return this.connectGCPProvider(organizationId, dto);
        }
        throw new BadRequestException('Unsupported provider');
    }

    async getStatus(userId: string, organizationId: string) {
        return {
            outlook: !!this.mockStore.get(`${userId}_outlook`),
            google: true,
            zoom: !!this.mockStore.get(`${userId}_zoom`),
            cloudProviders: await this.getCloudProviderStatus(organizationId),
        };
    }

    async getCloudProviderStatus(organizationId: string) {
        try {
            const integrations = await (this.prisma as any).integration.findMany({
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
        } catch (error) {
            return { error: 'Failed to fetch cloud provider status' };
        }
    }

    async disconnect(userId: string, provider: string) {
        this.mockStore.delete(`${userId}_${provider}`);
        return { success: true };
    }

    async disconnectCloudProvider(organizationId: string, integrationId: string) {
        try {
            await (this.prisma as any).integration.update({
                where: { id: integrationId },
                data: { status: 'INACTIVE' },
            });
            return { success: true, message: 'Cloud provider disconnected' };
        } catch (error) {
            throw new BadRequestException(`Failed to disconnect provider: ${error.message}`);
        }
    }

    async syncCloudProvider(organizationId: string, dto: SyncIntegrationDto) {
        try {
            const integration = await (this.prisma as any).integration.findUnique({
                where: { id: dto.integrationId },
            });

            if (!integration || integration.organizationId !== organizationId) {
                throw new BadRequestException('Integration not found');
            }

            const provider = integration.provider.toUpperCase();
            const config = JSON.parse(integration.config || '{}');

            let findings: Record<string, any>[] = [];

            if (provider === 'AWS') {
                findings = await this.awsService.fetchCloudTrailLogs(organizationId, config);
                const configSnapshots = await this.awsService.fetchConfigSnapshots(organizationId, config);
                const securityHubFindings = await this.awsService.fetchSecurityHubFindings(organizationId, config);
                findings = [...findings, ...configSnapshots, ...securityHubFindings];
            } else if (provider === 'AZURE') {
                findings = await this.azureService.fetchSecurityAssessments(organizationId, config);
                const defenderAlerts = await this.azureService.fetchDefenderAlerts(organizationId, config);
                const policyCompliance = await this.azureService.fetchPolicyCompliance(organizationId, config);
                findings = [...findings, ...defenderAlerts, ...policyCompliance];
            } else if (provider === 'GCP') {
                findings = await this.gcpService.fetchAuditLogs(organizationId, config);
                const securityFindings = await this.gcpService.fetchSecurityFindings(organizationId, config);
                const armorPolicies = await this.gcpService.fetchCloudArmorPolicies(organizationId, config);
                findings = [...findings, ...securityFindings, ...armorPolicies];
            }

            // Map findings to controls and store as evidence
            const mappedFindings = this.mapFindingsToControls(provider, findings);

            // Update integration sync timestamp
            await (this.prisma as any).integration.update({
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
        } catch (error) {
            throw new BadRequestException(`Sync failed: ${error.message}`);
        }
    }

    private mapFindingsToControls(provider: string, findings: Record<string, any>[]) {
        let mappings: Array<{ controlId: string; evidence: string; severity: string }> = [];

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

    private async connectAWSProvider(organizationId: string, dto: ConnectIntegrationDto) {
        if (!dto.awsConfig) {
            throw new BadRequestException('AWS configuration is required');
        }

        const isValid = await this.awsService.validateCredentials(dto.awsConfig);
        if (!isValid) {
            throw new BadRequestException('Invalid AWS credentials');
        }

        const integration = await (this.prisma as any).integration.upsert({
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

    private async connectAzureProvider(organizationId: string, dto: ConnectIntegrationDto) {
        if (!dto.azureConfig) {
            throw new BadRequestException('Azure configuration is required');
        }

        const isValid = await this.azureService.validateCredentials(dto.azureConfig);
        if (!isValid) {
            throw new BadRequestException('Invalid Azure credentials');
        }

        const integration = await (this.prisma as any).integration.upsert({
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

    private async connectGCPProvider(organizationId: string, dto: ConnectIntegrationDto) {
        if (!dto.gcpConfig) {
            throw new BadRequestException('GCP configuration is required');
        }

        const isValid = await this.gcpService.validateCredentials(dto.gcpConfig);
        if (!isValid) {
            throw new BadRequestException('Invalid GCP credentials');
        }

        const integration = await (this.prisma as any).integration.upsert({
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

    private async handleOutlookConnection(userId: string, dto: ConnectIntegrationDto) {
        console.log(`[Integrations] connecting Outlook for ${userId} with code ${dto.authCode}`);

        this.mockStore.set(`${userId}_outlook`, {
            connected: true,
            email: 'user@example.com',
            accessToken: 'mock_token_' + Date.now()
        });

        return { status: 'CONNECTED', provider: 'outlook', email: 'user@example.com' };
    }

    private async handleZoomConnection(userId: string, dto: ConnectIntegrationDto) {
        console.log(`[Integrations] connecting Zoom for ${userId}`);
        this.mockStore.set(`${userId}_zoom`, { connected: true });
        return { status: 'CONNECTED', provider: 'zoom' };
    }
}
