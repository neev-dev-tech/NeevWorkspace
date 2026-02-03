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
exports.IntegrationsController = void 0;
const common_1 = require("@nestjs/common");
const integrations_service_1 = require("./integrations.service");
const connect_integration_dto_1 = require("./dto/connect-integration.dto");
let IntegrationsController = class IntegrationsController {
    constructor(integrationsService) {
        this.integrationsService = integrationsService;
    }
    async connect(dto) {
        const mockUserId = 'user-123';
        const mockOrgId = 'org-123';
        return this.integrationsService.connect(mockUserId, mockOrgId, dto);
    }
    async getStatus() {
        const mockUserId = 'user-123';
        const mockOrgId = 'org-123';
        return this.integrationsService.getStatus(mockUserId, mockOrgId);
    }
    async getCloudProviderStatus() {
        const mockOrgId = 'org-123';
        return this.integrationsService.getCloudProviderStatus(mockOrgId);
    }
    async syncCloudProvider(dto) {
        const mockOrgId = 'org-123';
        return this.integrationsService.syncCloudProvider(mockOrgId, dto);
    }
    async disconnectCloudProvider(integrationId) {
        const mockOrgId = 'org-123';
        return this.integrationsService.disconnectCloudProvider(mockOrgId, integrationId);
    }
    async disconnect(provider) {
        const mockUserId = 'user-123';
        return this.integrationsService.disconnect(mockUserId, provider);
    }
};
exports.IntegrationsController = IntegrationsController;
__decorate([
    (0, common_1.Post)('connect'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [connect_integration_dto_1.ConnectIntegrationDto]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "connect", null);
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Get)('cloud-providers/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "getCloudProviderStatus", null);
__decorate([
    (0, common_1.Post)('cloud-providers/sync'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [connect_integration_dto_1.SyncIntegrationDto]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "syncCloudProvider", null);
__decorate([
    (0, common_1.Patch)('cloud-providers/:id/disconnect'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "disconnectCloudProvider", null);
__decorate([
    (0, common_1.Delete)(':provider'),
    __param(0, (0, common_1.Param)('provider')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "disconnect", null);
exports.IntegrationsController = IntegrationsController = __decorate([
    (0, common_1.Controller)('integrations'),
    __metadata("design:paramtypes", [integrations_service_1.IntegrationsService])
], IntegrationsController);
//# sourceMappingURL=integrations.controller.js.map