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
exports.RisksController = void 0;
const common_1 = require("@nestjs/common");
const risks_service_1 = require("./risks.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../rbac/roles.guard");
const roles_decorator_1 = require("../rbac/roles.decorator");
let RisksController = class RisksController {
    constructor(risksService) {
        this.risksService = risksService;
    }
    async getHeatmap(req) {
        return this.risksService.getHeatmapData(req.user.organizationId);
    }
    async getSummary(req) {
        return this.risksService.getRiskSummary(req.user.organizationId);
    }
    async findAll(req, category, level) {
        return this.risksService.getRisks(req.user.organizationId, { category, level });
    }
    async findOne(id, req) {
        return this.risksService.getRisk(id);
    }
    async create(req, createRiskDto) {
        return this.risksService.createRisk({ ...createRiskDto, ownerId: req.user.id }, req.user.organizationId);
    }
    async update(id, updateRiskDto, req) {
        return this.risksService.updateRisk(id, updateRiskDto, req.user.organizationId);
    }
    async delete(id, req) {
        return this.risksService.deleteRisk(id, req.user.organizationId);
    }
    async linkControl(riskId, body, req) {
        return this.risksService.linkControl(riskId, body.controlId, req.user.organizationId);
    }
    async unlinkControl(riskId, controlId, req) {
        return this.risksService.unlinkControl(riskId, controlId, req.user.organizationId);
    }
};
exports.RisksController = RisksController;
__decorate([
    (0, common_1.Get)('heatmap'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "getHeatmap", null);
__decorate([
    (0, common_1.Get)('summary'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "getSummary", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('level')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ORG_ADMIN', 'CONTROL_OWNER'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)('ORG_ADMIN', 'CONTROL_OWNER'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ORG_ADMIN', 'CONTROL_OWNER'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':id/link-control'),
    (0, roles_decorator_1.Roles)('ORG_ADMIN', 'CONTROL_OWNER'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "linkControl", null);
__decorate([
    (0, common_1.Delete)(':id/unlink-control/:controlId'),
    (0, roles_decorator_1.Roles)('ORG_ADMIN', 'CONTROL_OWNER'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('controlId')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], RisksController.prototype, "unlinkControl", null);
exports.RisksController = RisksController = __decorate([
    (0, common_1.Controller)('risks'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [risks_service_1.RisksService])
], RisksController);
//# sourceMappingURL=risks.controller.js.map