import { VendorsService } from './vendors.service';
export declare class VendorsController {
    private readonly vendorsService;
    constructor(vendorsService: VendorsService);
    create(req: any, createVendorDto: any): Promise<{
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
    findAll(req: any): Promise<{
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
    update(id: string, updateVendorDto: any): Promise<{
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
