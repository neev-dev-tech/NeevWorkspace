import { PrismaService } from '../prisma/prisma.service';
export declare class VendorsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: any, orgId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: string;
        category: string;
        contactName: string | null;
        contactEmail: string | null;
        riskScore: number;
    }>;
    findAll(orgId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: string;
        category: string;
        contactName: string | null;
        contactEmail: string | null;
        riskScore: number;
    }[]>;
    update(id: string, data: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: string;
        category: string;
        contactName: string | null;
        contactEmail: string | null;
        riskScore: number;
    }>;
}
