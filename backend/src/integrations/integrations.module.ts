import { Module } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { AWSService } from './aws.service';
import { AzureService } from './azure.service';
import { GCPService } from './gcp.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
    controllers: [IntegrationsController],
    providers: [
        IntegrationsService,
        AWSService,
        AzureService,
        GCPService,
        PrismaService,
    ],
    exports: [IntegrationsService, AWSService, AzureService, GCPService],
})
export class IntegrationsModule { }

