import { FrameworksService } from './frameworks.service';
export declare class FrameworksController {
    private frameworksService;
    constructor(frameworksService: FrameworksService);
    findAll(): Promise<({
        _count: {
            controls: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        version: string;
        description: string | null;
    })[]>;
    findOne(id: string): Promise<{
        controls: {
            id: string;
            createdAt: Date;
            description: string;
            controlCode: string;
            title: string;
            objective: string | null;
            evidenceRequired: string | null;
            reviewFrequency: string | null;
            frameworkId: string;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        version: string;
        description: string | null;
    }>;
    create(data: {
        name: string;
        version: string;
        description?: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        version: string;
        description: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        version: string;
        description: string | null;
    }>;
}
