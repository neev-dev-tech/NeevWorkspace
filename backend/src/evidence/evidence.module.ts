import { Module } from '@nestjs/common';
import { EvidenceService } from './evidence.service';
import { EvidenceController } from './evidence.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { TasksModule } from '../tasks/tasks.module';

@Module({
    imports: [PrismaModule, AuditLogModule, TasksModule],
    controllers: [EvidenceController],
    providers: [EvidenceService],
})
export class EvidenceModule { }
