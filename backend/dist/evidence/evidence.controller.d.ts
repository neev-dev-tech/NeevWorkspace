import { EvidenceService } from './evidence.service';
import { CreateEvidenceDto, UpdateStatusDto } from './dto/evidence.dto';
export declare class EvidenceController {
    private evidenceService;
    constructor(evidenceService: EvidenceService);
    upload(dto: CreateEvidenceDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    }>;
    findAll(req: any): Promise<({
        control: {
            description: string;
            controlCode: string;
            title: string;
            evidenceRequired: string;
        };
        uploadedBy: {
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    })[]>;
    findByControl(controlId: string, req: any): Promise<({
        uploadedBy: {
            email: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    })[]>;
    updateStatus(id: string, dto: UpdateStatusDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        organizationId: string;
        title: string;
        fileUrl: string;
        fileHash: string;
        status: import(".prisma/client").$Enums.EvidenceStatus;
        controlId: string;
        uploadedById: string;
    }>;
}
