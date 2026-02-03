"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicyTemplatesController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const policy_templates_service_1 = require("./policy-templates.service");
const create_policy_template_dto_1 = require("./dto/create-policy-template.dto");
const update_policy_template_dto_1 = require("./dto/update-policy-template.dto");
let PolicyTemplatesController = class PolicyTemplatesController {
    constructor(policyTemplatesService) {
        this.policyTemplatesService = policyTemplatesService;
    }
    create(createPolicyTemplateDto, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('User not authenticated');
        }
        return this.policyTemplatesService.create(createPolicyTemplateDto, req.user.id);
    }
    findAll(framework, category, published) {
        const filters = {
            framework,
            category,
            isPublished: published === 'true' ? true : published === 'false' ? false : undefined,
        };
        return this.policyTemplatesService.findAll(filters);
    }
    getByFramework(framework) {
        return this.policyTemplatesService.getTemplatesByFramework(framework);
    }
    getCategories() {
        return this.policyTemplatesService.getCategories();
    }
    findById(id) {
        return this.policyTemplatesService.findById(id);
    }
    update(id, updatePolicyTemplateDto) {
        return this.policyTemplatesService.update(id, updatePolicyTemplateDto);
    }
    publish(id) {
        return this.policyTemplatesService.publish(id);
    }
    unpublish(id) {
        return this.policyTemplatesService.unpublish(id);
    }
    duplicate(id, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('User not authenticated');
        }
        return this.policyTemplatesService.duplicate(id, req.user.id);
    }
    remove(id) {
        return this.policyTemplatesService.delete(id);
    }
};
exports.PolicyTemplatesController = PolicyTemplatesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_policy_template_dto_1.CreatePolicyTemplateDto, Object]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('framework')),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('published')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('by-framework/:framework'),
    __param(0, (0, common_1.Param)('framework')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "getByFramework", null);
__decorate([
    (0, common_1.Get)('categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "findById", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_policy_template_dto_1.UpdatePolicyTemplateDto]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "publish", null);
__decorate([
    (0, common_1.Post)(':id/unpublish'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "unpublish", null);
__decorate([
    (0, common_1.Post)(':id/duplicate'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "duplicate", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PolicyTemplatesController.prototype, "remove", null);
exports.PolicyTemplatesController = PolicyTemplatesController = __decorate([
    (0, common_1.Controller)('policy-templates'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [policy_templates_service_1.PolicyTemplatesService])
], PolicyTemplatesController);
//# sourceMappingURL=policy-templates.controller.js.map