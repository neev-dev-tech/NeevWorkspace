import { PoliciesService } from './policies.service';
export declare class PoliciesController {
    private policiesService;
    constructor(policiesService: PoliciesService);
    findAll(req: any, type?: string): Promise<({
        uploadedBy: {
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        version: string;
        title: string;
        fileUrl: string;
        fileHash: string | null;
        uploadedById: string;
        type: import(".prisma/client").$Enums.PolicyType;
    })[]>;
    create(data: any, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        version: string;
        title: string;
        fileUrl: string;
        fileHash: string | null;
        uploadedById: string;
        type: import(".prisma/client").$Enums.PolicyType;
    }>;
}
