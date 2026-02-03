import { RisksService } from './risks.service';
export declare class RisksController {
    private readonly risksService;
    constructor(risksService: RisksService);
    getHeatmap(req: any): Promise<{
        heatmap: any[];
        totalRisks: number;
        criticalCount: number;
        highCount: number;
        mediumCount: number;
        lowCount: number;
    }>;
    getSummary(req: any): Promise<{
        total: number;
        critical: number;
        high: number;
        medium: number;
        low: number;
        averageScore: number;
    }>;
    findAll(req: any, category?: string, level?: string): Promise<({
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
    findOne(id: string, req: any): Promise<{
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
    create(req: any, createRiskDto: any): Promise<{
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
    update(id: string, updateRiskDto: any, req: any): Promise<{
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
    delete(id: string, req: any): Promise<{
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
    linkControl(riskId: string, body: {
        controlId: string;
    }, req: any): Promise<{
        id: string;
        createdAt: Date;
        controlId: string;
        riskId: string;
    }>;
    unlinkControl(riskId: string, controlId: string, req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
