"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicyTemplatesModule = void 0;
const common_1 = require("@nestjs/common");
const policy_templates_service_1 = require("./policy-templates.service");
const policy_templates_controller_1 = require("./policy-templates.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const auth_module_1 = require("../auth/auth.module");
let PolicyTemplatesModule = class PolicyTemplatesModule {
};
exports.PolicyTemplatesModule = PolicyTemplatesModule;
exports.PolicyTemplatesModule = PolicyTemplatesModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, auth_module_1.AuthModule],
        controllers: [policy_templates_controller_1.PolicyTemplatesController],
        providers: [policy_templates_service_1.PolicyTemplatesService],
        exports: [policy_templates_service_1.PolicyTemplatesService],
    })
], PolicyTemplatesModule);
//# sourceMappingURL=policy-templates.module.js.map