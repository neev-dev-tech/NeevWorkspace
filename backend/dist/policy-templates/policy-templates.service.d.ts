import { PrismaService } from '../prisma/prisma.service';
import { CreatePolicyTemplateDto } from './dto/create-policy-template.dto';
import { UpdatePolicyTemplateDto } from './dto/update-policy-template.dto';
export declare class PolicyTemplatesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreatePolicyTemplateDto, userId: string): Promise<{
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    findAll(filters?: {
        framework?: string;
        category?: string;
        isPublished?: boolean;
    }): Promise<({
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    })[]>;
    findById(id: string): Promise<{
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    update(id: string, dto: UpdatePolicyTemplateDto): Promise<{
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    delete(id: string): Promise<{
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    publish(id: string): Promise<{
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    unpublish(id: string): Promise<{
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    duplicate(id: string, userId: string): Promise<{
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    }>;
    getTemplatesByFramework(framework: string): Promise<({
        createdBy: {
            email: string;
            fullName: string;
            id: string;
        };
    } & {
        framework: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        description: string | null;
        category: string;
        templateContent: string;
        sections: string[];
        isPublished: boolean;
        createdById: string | null;
    })[]>;
    getCategories(): Promise<string[]>;
}
