export declare enum IntegrationProvider {
    OUTLOOK = "outlook",
    GOOGLE = "google",
    ZOOM = "zoom",
    AWS = "AWS",
    AZURE = "AZURE",
    GCP = "GCP"
}
export declare class AWSConfigDto {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
}
export declare class AzureConfigDto {
    tenantId: string;
    clientId: string;
    clientSecret: string;
    subscriptionId: string;
}
export declare class GCPConfigDto {
    projectId: string;
    serviceAccountJson: string;
}
export declare class ConnectIntegrationDto {
    provider: IntegrationProvider;
    authCode?: string;
    redirectUri?: string;
    name: string;
    description?: string;
    awsConfig?: AWSConfigDto;
    azureConfig?: AzureConfigDto;
    gcpConfig?: GCPConfigDto;
}
export declare class SyncIntegrationDto {
    integrationId: string;
    syncType?: string;
}
