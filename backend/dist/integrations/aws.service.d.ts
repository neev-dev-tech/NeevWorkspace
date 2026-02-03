import { PrismaService } from '../prisma/prisma.service';
interface AWSConfig {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
}
interface CloudTrailEvent {
    eventId: string;
    eventTime: string;
    eventName: string;
    eventSource: string;
    sourceIPAddress: string;
    userAgent: string;
    requestParameters?: Record<string, unknown>;
    responseElements?: Record<string, unknown>;
    errorCode?: string;
    errorMessage?: string;
}
export declare class AWSService {
    private prisma;
    constructor(prisma: PrismaService);
    validateCredentials(config: AWSConfig): Promise<boolean>;
    fetchCloudTrailLogs(_organizationId: string, _config: AWSConfig, _options?: {
        startTime?: Date;
        endTime?: Date;
    }): Promise<CloudTrailEvent[]>;
    fetchConfigSnapshots(_organizationId: string, _config: AWSConfig): Promise<Record<string, unknown>[]>;
    fetchSecurityHubFindings(_organizationId: string, _config: AWSConfig): Promise<Record<string, unknown>[]>;
    mapFindingsToControls(findings: Array<CloudTrailEvent | Record<string, unknown>>): Array<{
        controlId: string;
        evidence: string;
        severity: string;
    }>;
}
export {};
