import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit-log/audit-log.service';

@Injectable()
export class PoliciesService {
    constructor(
        private prisma: PrismaService,
        private auditLog: AuditLogService,
    ) { }

    async findAll(orgId: string, type?: string) {
        return this.prisma.policy.findMany({
            where: {
                organizationId: orgId,
                ...(type ? { type: type as any } : {}),
            },
            include: { uploadedBy: { select: { fullName: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async create(data: any, user: any) {
        const policy = await this.prisma.policy.create({
            data: {
                title: data.title,
                version: data.version,
                type: data.type,
                fileUrl: data.fileUrl,
                fileHash: data.fileHash,
                organizationId: user.organizationId,
                uploadedById: user.id,
            },
        });

        await this.auditLog.log({
            action: 'POLICY_CREATED',
            entity: 'Policy',
            entityId: policy.id,
            actorId: user.id,
            metadata: { title: data.title, type: data.type },
        });

        return policy;
    }
}
