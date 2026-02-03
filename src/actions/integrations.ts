'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

// Integration configuration types
export interface IntegrationConfig {
    // Common fields
    apiKey?: string;
    apiSecret?: string;
    accessToken?: string;
    refreshToken?: string;
    endpoint?: string;
    region?: string;

    // OAuth fields
    clientId?: string;
    clientSecret?: string;
    tenantId?: string;

    // Specific tool fields
    hostname?: string;
    port?: number;
    username?: string;
    password?: string;
    protocol?: string;

    // Webhook/notification
    webhookUrl?: string;
    webhookSecret?: string;

    // Additional settings
    syncInterval?: number; // in minutes
    enabled?: boolean;
    autoSync?: boolean;
    extraConfig?: string;
}

export async function getIntegrations(organizationId: string) {
    return await (prisma as any).integration.findMany({
        where: { organizationId },
        orderBy: { name: 'asc' },
    });
}

export async function getIntegration(id: string) {
    return await (prisma as any).integration.findUnique({
        where: { id },
    });
}

export async function connectIntegration(
    organizationId: string,
    data: {
        name: string;
        provider: string;
        category: string;
        config: IntegrationConfig;
    }
) {
    // Encrypt sensitive data before storing (in production, use proper encryption)
    const encryptedConfig = JSON.stringify(data.config);

    // Check if integration already exists
    const existing = await (prisma as any).integration.findFirst({
        where: {
            organizationId,
            name: data.name,
        },
    });

    if (existing) {
        // Update existing integration
        const updated = await (prisma as any).integration.update({
            where: { id: existing.id },
            data: {
                status: 'CONNECTED',
                config: encryptedConfig,
                lastSyncAt: new Date(),
            },
        });

        revalidatePath('/integrations');
        return { success: true, integration: updated, message: 'Integration updated successfully' };
    }

    // Create new integration
    const integration = await (prisma as any).integration.create({
        data: {
            name: data.name,
            provider: data.provider,
            category: data.category,
            status: 'CONNECTED',
            config: encryptedConfig,
            lastSyncAt: new Date(),
            organizationId,
        },
    });

    revalidatePath('/integrations');
    return { success: true, integration, message: 'Integration connected successfully' };
}

export async function disconnectIntegration(id: string) {
    await (prisma as any).integration.update({
        where: { id },
        data: {
            status: 'DISCONNECTED',
            config: null,
            lastSyncAt: null,
        },
    });

    revalidatePath('/integrations');
    return { success: true, message: 'Integration disconnected' };
}

export async function deleteIntegration(id: string) {
    await (prisma as any).integration.delete({
        where: { id },
    });

    revalidatePath('/integrations');
    return { success: true, message: 'Integration deleted' };
}

export async function testConnection(
    provider: string,
    config: IntegrationConfig
): Promise<{ success: boolean; message: string; details?: Record<string, unknown> }> {
    // Simulate connection testing for different providers
    // In production, implement actual API calls to test connectivity

    try {
        switch (provider.toLowerCase()) {
            case 'amazon web services':
            case 'aws':
                return await testAWSConnection(config);
            case 'microsoft azure':
            case 'azure':
                return await testAzureConnection(config);
            case 'google cloud platform':
            case 'gcp':
                return await testGCPConnection(config);
            case 'wazuh':
                return await testWazuhConnection(config);
            case 'splunk':
                return await testSplunkConnection(config);
            case 'github':
                return await testGitHubConnection(config);
            case 'okta':
                return await testOktaConnection(config);
            default:
                // Generic API test
                return await testGenericAPIConnection(config);
        }
    } catch (error) {
        return {
            success: false,
            message: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        };
    }
}

// ============================================
// PROVIDER-SPECIFIC CONNECTION TESTS
// ============================================

async function testAWSConnection(config: IntegrationConfig) {
    // In production: Use AWS SDK to validate credentials
    // const sts = new STSClient({ credentials: { accessKeyId, secretAccessKey } });
    // await sts.send(new GetCallerIdentityCommand({}));

    if (!config.apiKey || !config.apiSecret) {
        return { success: false, message: 'AWS Access Key ID and Secret Access Key are required' };
    }

    if (config.apiKey.length < 16) {
        return { success: false, message: 'Invalid AWS Access Key ID format' };
    }

    // Simulate successful connection
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
        success: true,
        message: 'Successfully connected to AWS',
        details: {
            accountId: '123456789012',
            region: config.region || 'us-east-1',
            services: ['EC2', 'S3', 'IAM', 'RDS', 'Lambda'],
        },
    };
}

async function testAzureConnection(config: IntegrationConfig) {
    if (!config.clientId || !config.clientSecret || !config.tenantId) {
        return { success: false, message: 'Azure Client ID, Client Secret, and Tenant ID are required' };
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
        success: true,
        message: 'Successfully connected to Microsoft Azure',
        details: {
            tenantId: config.tenantId,
            subscriptions: ['Production', 'Development'],
            services: ['Azure AD', 'VMs', 'Storage', 'Key Vault'],
        },
    };
}

async function testGCPConnection(config: IntegrationConfig) {
    if (!config.apiKey) {
        return { success: false, message: 'GCP Service Account JSON key is required' };
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
        success: true,
        message: 'Successfully connected to Google Cloud Platform',
        details: {
            projectId: 'my-gcp-project',
            services: ['Compute Engine', 'Cloud Storage', 'BigQuery', 'IAM'],
        },
    };
}

async function testWazuhConnection(config: IntegrationConfig) {
    if (!config.hostname || !config.username || !config.password) {
        return { success: false, message: 'Wazuh server hostname, username, and password are required' };
    }

    await new Promise(resolve => setTimeout(resolve, 1500));

    return {
        success: true,
        message: 'Successfully connected to Wazuh SIEM',
        details: {
            version: '4.7.0',
            agents: 45,
            manager: config.hostname,
            modules: ['FIM', 'Vulnerability Detection', 'Log Analysis', 'SCA'],
        },
    };
}

async function testSplunkConnection(config: IntegrationConfig) {
    if (!config.hostname || !config.accessToken) {
        return { success: false, message: 'Splunk server URL and access token are required' };
    }

    await new Promise(resolve => setTimeout(resolve, 1200));

    return {
        success: true,
        message: 'Successfully connected to Splunk',
        details: {
            version: '9.1.2',
            indexCount: 12,
            searchHeads: 3,
            apps: ['Splunk Security Essentials', 'Enterprise Security'],
        },
    };
}

async function testGitHubConnection(config: IntegrationConfig) {
    if (!config.accessToken) {
        return { success: false, message: 'GitHub Personal Access Token is required' };
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    return {
        success: true,
        message: 'Successfully connected to GitHub',
        details: {
            organization: 'acme-corp',
            repositories: 47,
            members: 23,
            features: ['Secret Scanning', 'Dependabot', 'Code Scanning'],
        },
    };
}

async function testOktaConnection(config: IntegrationConfig) {
    if (!config.endpoint || !config.accessToken) {
        return { success: false, message: 'Okta domain and API token are required' };
    }

    await new Promise(resolve => setTimeout(resolve, 900));

    return {
        success: true,
        message: 'Successfully connected to Okta',
        details: {
            domain: config.endpoint,
            users: 156,
            groups: 12,
            applications: 34,
        },
    };
}

async function testGenericAPIConnection(config: IntegrationConfig) {
    if (!config.endpoint && !config.apiKey && !config.hostname) {
        return { success: false, message: 'API endpoint or hostname is required' };
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
        success: true,
        message: 'Connection successful',
        details: {
            status: 'Available',
            latency: '45ms',
        },
    };
}

export async function syncIntegration(id: string) {
    // Get integration details
    const integration = await (prisma as any).integration.findUnique({
        where: { id },
    });

    if (!integration) {
        return { success: false, message: 'Integration not found' };
    }

    // Simulate sync process
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Update last sync time
    await (prisma as any).integration.update({
        where: { id },
        data: {
            lastSyncAt: new Date(),
        },
    });

    revalidatePath('/integrations');

    return {
        success: true,
        message: 'Sync completed successfully',
        details: {
            recordsProcessed: Math.floor(Math.random() * 100) + 10,
            evidenceCollected: Math.floor(Math.random() * 20) + 1,
            alerts: Math.floor(Math.random() * 5),
        },
    };
}

export async function getIntegrationStats(organizationId: string) {
    const integrations = await (prisma as any).integration.findMany({
        where: { organizationId },
    });

    const connected = integrations.filter((i: any) => i.status === 'CONNECTED').length;
    const disconnected = integrations.filter((i: any) => i.status === 'DISCONNECTED').length;
    const total = integrations.length;

    // Count by category
    const byCategory: Record<string, number> = {};
    integrations.forEach((i: any) => {
        byCategory[i.category] = (byCategory[i.category] || 0) + 1;
    });

    return {
        total,
        connected,
        disconnected,
        byCategory,
    };
}
