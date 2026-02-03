import { ConnectIntegrationDto, SyncIntegrationDto } from './dto/connect-integration.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AWSService } from './aws.service';
import { AzureService } from './azure.service';
import { GCPService } from './gcp.service';
export declare class IntegrationsService {
    private prisma;
    private awsService;
    private azureService;
    private gcpService;
    private mockStore;
    constructor(prisma: PrismaService, awsService: AWSService, azureService: AzureService, gcpService: GCPService);
    connect(userId: string, organizationId: string, dto: ConnectIntegrationDto): Promise<{
        status: string;
        provider: string;
    }>;
    getStatus(userId: string, organizationId: string): Promise<{
        outlook: boolean;
        google: boolean;
        zoom: boolean;
        cloudProviders: any;
    }>;
    getCloudProviderStatus(organizationId: string): Promise<any>;
    disconnect(userId: string, provider: string): Promise<{
        success: boolean;
    }>;
    disconnectCloudProvider(organizationId: string, integrationId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    syncCloudProvider(organizationId: string, dto: SyncIntegrationDto): Promise<{
        success: boolean;
        provider: any;
        findingsCount: number;
        evidenceCount: number;
        lastSync: Date;
    }>;
    private mapFindingsToControls;
    private connectAWSProvider;
    private connectAzureProvider;
    private connectGCPProvider;
    private handleOutlookConnection;
    private handleZoomConnection;
}
