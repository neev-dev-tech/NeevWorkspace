import { ControlsService } from './controls.service';
export declare class ControlsController {
    private controlsService;
    constructor(controlsService: ControlsService);
    findAll(frameworkId?: string): Promise<({
        framework: {
            name: string;
        };
        sourceMappings: ({
            targetControl: {
                framework: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    version: string;
                    description: string | null;
                };
            } & {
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
            sourceControlId: string;
            targetControlId: string;
            type: import(".prisma/client").$Enums.MappingType;
        })[];
        targetMappings: ({
            sourceControl: {
                framework: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    version: string;
                    description: string | null;
                };
            } & {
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
            sourceControlId: string;
            targetControlId: string;
            type: import(".prisma/client").$Enums.MappingType;
        })[];
    } & {
        id: string;
        createdAt: Date;
        description: string;
        controlCode: string;
        title: string;
        objective: string | null;
        evidenceRequired: string | null;
        reviewFrequency: string | null;
        frameworkId: string;
    })[]>;
    findOne(id: string): Promise<{
        framework: {
            id: string;
            name: string;
            createdAt: Date;
            version: string;
            description: string | null;
        };
        evidences: {
            id: string;
            createdAt: Date;
            organizationId: string;
            title: string;
            fileUrl: string;
            fileHash: string;
            status: import(".prisma/client").$Enums.EvidenceStatus;
            controlId: string;
            uploadedById: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        description: string;
        controlCode: string;
        title: string;
        objective: string | null;
        evidenceRequired: string | null;
        reviewFrequency: string | null;
        frameworkId: string;
    }>;
    create(data: any): Promise<{
        id: string;
        createdAt: Date;
        description: string;
        controlCode: string;
        title: string;
        objective: string | null;
        evidenceRequired: string | null;
        reviewFrequency: string | null;
        frameworkId: string;
    }>;
}
