import { PrismaService } from '../prisma/prisma.service';
interface GCPConfig {
    projectId: string;
    serviceAccountJson: string;
}
export declare class GCPService {
    private prisma;
    constructor(prisma: PrismaService);
    validateCredentials(config: GCPConfig): Promise<boolean>;
    fetchAuditLogs(organizationId: string, config: GCPConfig, options?: {
        startTime?: Date;
        endTime?: Date;
    }): Promise<Record<string, any>[]>;
    fetchSecurityFindings(organizationId: string, config: GCPConfig): Promise<Record<string, any>[]>;
    fetchCloudArmorPolicies(organizationId: string, config: GCPConfig): Promise<Record<string, any>[]>;
    mapFindingsToControls(findings: Record<string, any>[]): Array<{
        controlId: string;
        evidence: string;
        severity: string;
    }>;
}
export {};
