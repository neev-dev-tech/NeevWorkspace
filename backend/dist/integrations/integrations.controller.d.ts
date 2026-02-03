import { IntegrationsService } from './integrations.service';
import { ConnectIntegrationDto, SyncIntegrationDto } from './dto/connect-integration.dto';
export declare class IntegrationsController {
    private readonly integrationsService;
    constructor(integrationsService: IntegrationsService);
    connect(dto: ConnectIntegrationDto): Promise<{
        status: string;
        provider: string;
    }>;
    getStatus(): Promise<{
        outlook: boolean;
        google: boolean;
        zoom: boolean;
        cloudProviders: any;
    }>;
    getCloudProviderStatus(): Promise<any>;
    syncCloudProvider(dto: SyncIntegrationDto): Promise<{
        success: boolean;
        provider: any;
        findingsCount: number;
        evidenceCount: number;
        lastSync: Date;
    }>;
    disconnectCloudProvider(integrationId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    disconnect(provider: string): Promise<{
        success: boolean;
    }>;
}
