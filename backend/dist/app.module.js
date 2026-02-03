"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./auth/auth.module");
const organizations_module_1 = require("./organizations/organizations.module");
const frameworks_module_1 = require("./frameworks/frameworks.module");
const controls_module_1 = require("./controls/controls.module");
const evidence_module_1 = require("./evidence/evidence.module");
const audits_module_1 = require("./audits/audits.module");
const reviews_module_1 = require("./reviews/reviews.module");
const policies_module_1 = require("./policies/policies.module");
const audit_log_module_1 = require("./audit-log/audit-log.module");
const risks_module_1 = require("./risks/risks.module");
const vendors_module_1 = require("./vendors/vendors.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const tasks_module_1 = require("./tasks/tasks.module");
const integrations_module_1 = require("./integrations/integrations.module");
const policy_templates_module_1 = require("./policy-templates/policy-templates.module");
const reports_module_1 = require("./reports/reports.module");
const compliance_module_1 = require("./compliance/compliance.module");
const alerts_module_1 = require("./alerts/alerts.module");
const scheduled_tasks_module_1 = require("./scheduled-tasks/scheduled-tasks.module");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: 60000,
                    limit: 100,
                }]),
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            organizations_module_1.OrganizationsModule,
            frameworks_module_1.FrameworksModule,
            controls_module_1.ControlsModule,
            evidence_module_1.EvidenceModule,
            audits_module_1.AuditsModule,
            reviews_module_1.ReviewsModule,
            policies_module_1.PoliciesModule,
            audit_log_module_1.AuditLogModule,
            risks_module_1.RisksModule,
            vendors_module_1.VendorsModule,
            dashboard_module_1.DashboardModule,
            tasks_module_1.TasksModule,
            integrations_module_1.IntegrationsModule,
            policy_templates_module_1.PolicyTemplatesModule,
            reports_module_1.ReportsModule,
            compliance_module_1.ComplianceModule,
            alerts_module_1.AlertsModule,
            scheduled_tasks_module_1.ScheduledTasksModule,
        ],
        controllers: [],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map