import { PolicyTemplatesService } from './policy-templates.service';
import { CreatePolicyTemplateDto } from './dto/create-policy-template.dto';
import { UpdatePolicyTemplateDto } from './dto/update-policy-template.dto';
interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        organizationId: string;
    };
}
export declare class PolicyTemplatesController {
    private readonly policyTemplatesService;
    constructor(policyTemplatesService: PolicyTemplatesService);
    create(createPolicyTemplateDto: CreatePolicyTemplateDto, req: AuthRequest): Promise<{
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
    findAll(framework?: string, category?: string, published?: string): Promise<({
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
    getByFramework(framework: string): Promise<({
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
    update(id: string, updatePolicyTemplateDto: UpdatePolicyTemplateDto): Promise<{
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
    duplicate(id: string, req: AuthRequest): Promise<{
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
    remove(id: string): Promise<{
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
}
export {};
