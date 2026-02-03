import { PrismaService } from '../prisma/prisma.service';
interface AzureConfig {
    tenantId: string;
    clientId: string;
    clientSecret: string;
    subscriptionId: string;
}
export declare class AzureService {
    private prisma;
    constructor(prisma: PrismaService);
    validateCredentials(config: AzureConfig): Promise<boolean>;
    fetchSecurityAssessments(organizationId: string, config: AzureConfig): Promise<Record<string, any>[]>;
    fetchDefenderAlerts(organizationId: string, config: AzureConfig): Promise<Record<string, any>[]>;
    fetchPolicyCompliance(organizationId: string, config: AzureConfig): Promise<Record<string, any>[]>;
    mapFindingsToControls(assessments: Record<string, any>[]): Array<{
        controlId: string;
        evidence: string;
        severity: string;
    }>;
}
export {};
