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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncIntegrationDto = exports.ConnectIntegrationDto = exports.GCPConfigDto = exports.AzureConfigDto = exports.AWSConfigDto = exports.IntegrationProvider = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
var IntegrationProvider;
(function (IntegrationProvider) {
    IntegrationProvider["OUTLOOK"] = "outlook";
    IntegrationProvider["GOOGLE"] = "google";
    IntegrationProvider["ZOOM"] = "zoom";
    IntegrationProvider["AWS"] = "AWS";
    IntegrationProvider["AZURE"] = "AZURE";
    IntegrationProvider["GCP"] = "GCP";
})(IntegrationProvider || (exports.IntegrationProvider = IntegrationProvider = {}));
class AWSConfigDto {
}
exports.AWSConfigDto = AWSConfigDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AWSConfigDto.prototype, "accessKeyId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AWSConfigDto.prototype, "secretAccessKey", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AWSConfigDto.prototype, "region", void 0);
class AzureConfigDto {
}
exports.AzureConfigDto = AzureConfigDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AzureConfigDto.prototype, "tenantId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AzureConfigDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AzureConfigDto.prototype, "clientSecret", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AzureConfigDto.prototype, "subscriptionId", void 0);
class GCPConfigDto {
}
exports.GCPConfigDto = GCPConfigDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GCPConfigDto.prototype, "projectId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GCPConfigDto.prototype, "serviceAccountJson", void 0);
class ConnectIntegrationDto {
}
exports.ConnectIntegrationDto = ConnectIntegrationDto;
__decorate([
    (0, class_validator_1.IsEnum)(IntegrationProvider),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "provider", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "authCode", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "redirectUri", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => AWSConfigDto),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", AWSConfigDto)
], ConnectIntegrationDto.prototype, "awsConfig", void 0);
__decorate([
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => AzureConfigDto),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", AzureConfigDto)
], ConnectIntegrationDto.prototype, "azureConfig", void 0);
__decorate([
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => GCPConfigDto),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", GCPConfigDto)
], ConnectIntegrationDto.prototype, "gcpConfig", void 0);
class SyncIntegrationDto {
}
exports.SyncIntegrationDto = SyncIntegrationDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SyncIntegrationDto.prototype, "integrationId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SyncIntegrationDto.prototype, "syncType", void 0);
//# sourceMappingURL=connect-integration.dto.js.map