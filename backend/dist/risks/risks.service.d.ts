import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
export declare class RisksService {
    private prisma;
    constructor(prisma: PrismaService);
    getHeatmapData(organizationId: string): Promise<{
        heatmap: any[];
        totalRisks: number;
        criticalCount: number;
        highCount: number;
        mediumCount: number;
        lowCount: number;
    }>;
    getRiskSummary(organizationId: string): Promise<{
        total: number;
        critical: number;
        high: number;
        medium: number;
        low: number;
        averageScore: number;
    }>;
    getRisks(organizationId: string, filters?: {
        category?: string;
        level?: string;
    }): Promise<({
        owner: {
            email: string;
            fullName: string;
            id: string;
        };
        mitigatingControls: ({
            control: {
                id: string;
                controlCode: string;
                title: string;
            };
        } & {
            id: string;
            createdAt: Date;
            controlId: string;
            riskId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    })[]>;
    getRisk(id: string): Promise<{
        organization: {
            id: string;
            name: string;
        };
        owner: {
            email: string;
            fullName: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            passwordHash: string;
            role: import(".prisma/client").$Enums.UserRole;
            isActive: boolean;
            mfaEnabled: boolean;
            mfaSecret: string | null;
            organizationId: string;
        };
        mitigatingControls: ({
            control: {
                id: string;
                createdAt: Date;
                description: string;
                controlCode: string;
                title: string;
                objective: string | null;
                evidenceRequired: string | null;
                reviewFrequency: string | null;
                frameworkId: string;
            };
        } & {
            id: string;
            createdAt: Date;
            controlId: string;
            riskId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    }>;
    createRisk(dto: any, organizationId: string): Promise<{
        owner: {
            email: string;
            fullName: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            passwordHash: string;
            role: import(".prisma/client").$Enums.UserRole;
            isActive: boolean;
            mfaEnabled: boolean;
            mfaSecret: string | null;
            organizationId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    }>;
    updateRisk(id: string, dto: any, organizationId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    }>;
    deleteRisk(id: string, organizationId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    }>;
    linkControl(riskId: string, controlId: string, organizationId: string): Promise<{
        id: string;
        createdAt: Date;
        controlId: string;
        riskId: string;
    }>;
    unlinkControl(riskId: string, controlId: string, organizationId: string): Promise<Prisma.BatchPayload>;
    create(data: any, userId: string, orgId: string): Promise<{
        owner: {
            email: string;
            fullName: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            passwordHash: string;
            role: import(".prisma/client").$Enums.UserRole;
            isActive: boolean;
            mfaEnabled: boolean;
            mfaSecret: string | null;
            organizationId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    }>;
    findAll(orgId: string): Promise<({
        owner: {
            email: string;
            fullName: string;
            id: string;
        };
        mitigatingControls: ({
            control: {
                id: string;
                controlCode: string;
                title: string;
            };
        } & {
            id: string;
            createdAt: Date;
            controlId: string;
            riskId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    })[]>;
    update(id: string, data: any, orgId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        description: string | null;
        title: string;
        category: string;
        impact: number;
        likelihood: number;
        score: number;
        level: import(".prisma/client").$Enums.RiskLevel;
        treatmentType: string | null;
        treatmentStatus: string | null;
        mitigationPlan: string | null;
        residualImpact: number | null;
        residualLikelihood: number | null;
        residualScore: number | null;
        ownerId: string;
    }>;
    private calculateLevel;
}
