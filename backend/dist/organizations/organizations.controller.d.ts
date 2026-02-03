import { OrganizationsService } from './organizations.service';
export declare class OrganizationsController {
    private orgsService;
    constructor(orgsService: OrganizationsService);
    getMyOrg(req: any): Promise<{
        _count: {
            users: number;
            policies: number;
            audits: number;
        };
    } & {
        id: string;
        name: string;
        industry: string | null;
        domain: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getUsers(req: any): Promise<{
        email: string;
        fullName: string;
        id: string;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
    }[]>;
    addUser(req: any, data: {
        email: string;
        fullName: string;
        role: string;
        password: string;
    }): Promise<{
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
    }>;
}
