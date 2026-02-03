import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { FrameworksModule } from './frameworks/frameworks.module';
import { ControlsModule } from './controls/controls.module';
import { EvidenceModule } from './evidence/evidence.module';
import { AuditsModule } from './audits/audits.module';
import { ReviewsModule } from './reviews/reviews.module';
import { PoliciesModule } from './policies/policies.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { RisksModule } from './risks/risks.module';
import { VendorsModule } from './vendors/vendors.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { TasksModule } from './tasks/tasks.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { PolicyTemplatesModule } from './policy-templates/policy-templates.module';
import { ReportsModule } from './reports/reports.module';
import { ComplianceModule } from './compliance/compliance.module';
import { AlertsModule } from './alerts/alerts.module';
import { ScheduledTasksModule } from './scheduled-tasks/scheduled-tasks.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

@Module({
    imports: [
        ThrottlerModule.forRoot([{
            ttl: 60000,
            limit: 100,
        }]),
        ConfigModule.forRoot({ isGlobal: true }),
        PrismaModule,
        AuthModule,
        OrganizationsModule,
        FrameworksModule,
        ControlsModule,
        EvidenceModule,
        AuditsModule,
        ReviewsModule,
        PoliciesModule,
        AuditLogModule,
        RisksModule,
        VendorsModule,
        DashboardModule,
        TasksModule,
        IntegrationsModule,
        PolicyTemplatesModule,
        ReportsModule,
        ComplianceModule,
        AlertsModule,
        ScheduledTasksModule,
    ],
    controllers: [],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule { }
