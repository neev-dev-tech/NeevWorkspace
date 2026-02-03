import { IsString, IsNotEmpty, IsEnum, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export enum IntegrationProvider {
    // Communication integrations
    OUTLOOK = 'outlook',
    GOOGLE = 'google',
    ZOOM = 'zoom',
    // Cloud provider integrations
    AWS = 'AWS',
    AZURE = 'AZURE',
    GCP = 'GCP',
}

export class AWSConfigDto {
    @IsString()
    @IsNotEmpty()
    accessKeyId: string;

    @IsString()
    @IsNotEmpty()
    secretAccessKey: string;

    @IsString()
    @IsNotEmpty()
    region: string;
}

export class AzureConfigDto {
    @IsString()
    @IsNotEmpty()
    tenantId: string;

    @IsString()
    @IsNotEmpty()
    clientId: string;

    @IsString()
    @IsNotEmpty()
    clientSecret: string;

    @IsString()
    @IsNotEmpty()
    subscriptionId: string;
}

export class GCPConfigDto {
    @IsString()
    @IsNotEmpty()
    projectId: string;

    @IsString()
    @IsNotEmpty()
    serviceAccountJson: string;
}

export class ConnectIntegrationDto {
    @IsEnum(IntegrationProvider)
    provider: IntegrationProvider;

    @IsString()
    @IsOptional()
    authCode?: string;

    @IsString()
    @IsOptional()
    redirectUri?: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    // Cloud provider configs
    @ValidateNested()
    @Type(() => AWSConfigDto)
    @IsOptional()
    awsConfig?: AWSConfigDto;

    @ValidateNested()
    @Type(() => AzureConfigDto)
    @IsOptional()
    azureConfig?: AzureConfigDto;

    @ValidateNested()
    @Type(() => GCPConfigDto)
    @IsOptional()
    gcpConfig?: GCPConfigDto;
}

export class SyncIntegrationDto {
    @IsString()
    @IsNotEmpty()
    integrationId: string;

    @IsString()
    @IsOptional()
    syncType?: string; // 'full' | 'incremental' | 'specific-source'
}
