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
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const reports_service_1 = require("./reports.service");
let ReportsController = class ReportsController {
    constructor(reportService) {
        this.reportService = reportService;
    }
    async generateReport(req, options) {
        const organizationId = req.user?.organizationId;
        const userId = req.user?.id;
        if (!organizationId || !userId) {
            throw new common_1.UnauthorizedException('User information not found in request');
        }
        if (!options.reportType) {
            throw new common_1.BadRequestException('reportType is required');
        }
        const validTypes = ['EXECUTIVE_SUMMARY', 'AUDIT_TRAIL', 'COMPLIANCE_STATUS', 'RISK_ASSESSMENT'];
        if (!validTypes.includes(options.reportType)) {
            throw new common_1.BadRequestException(`Invalid reportType. Must be one of: ${validTypes.join(', ')}`);
        }
        return this.reportService.createAndSaveReport(organizationId, userId, {
            organizationId,
            reportType: options.reportType,
            period: options.period,
            isConfidential: options.isConfidential,
        });
    }
    async listReports(req, type, status, limit) {
        const organizationId = req.user?.organizationId;
        if (!organizationId) {
            throw new common_1.UnauthorizedException('Organization ID not found in request');
        }
        const limitNum = limit ? parseInt(limit) : 50;
        if (isNaN(limitNum) || limitNum < 1) {
            throw new common_1.BadRequestException('limit must be a positive number');
        }
        return this.reportService.getReports(organizationId, {
            type,
            status,
            limit: limitNum,
        });
    }
    async getReport(reportId, req) {
        if (!reportId) {
            throw new common_1.BadRequestException('Report ID is required');
        }
        const organizationId = req.user?.organizationId;
        if (!organizationId) {
            throw new common_1.UnauthorizedException('Organization ID not found in request');
        }
        try {
            return await this.reportService.getReportDetails(reportId);
        }
        catch (error) {
            if (error.message.includes('not found')) {
                throw new common_1.NotFoundException(`Report with ID ${reportId} not found`);
            }
            throw error;
        }
    }
    async finalizeReport(reportId, req) {
        if (!reportId) {
            throw new common_1.BadRequestException('Report ID is required');
        }
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException('User ID not found in request');
        }
        try {
            return await this.reportService.finalizeReport(reportId, userId);
        }
        catch (error) {
            if (error.message.includes('not found')) {
                throw new common_1.NotFoundException(`Report with ID ${reportId} not found`);
            }
            throw error;
        }
    }
    async deleteReport(reportId) {
        if (!reportId) {
            throw new common_1.BadRequestException('Report ID is required');
        }
        try {
            await this.reportService.deleteReport(reportId);
        }
        catch (error) {
            if (error.message.includes('not found')) {
                throw new common_1.NotFoundException(`Report with ID ${reportId} not found`);
            }
            throw error;
        }
    }
    async generateExecutiveSummary(req, body) {
        const organizationId = req.user?.organizationId;
        const userId = req.user?.id;
        if (!organizationId || !userId) {
            throw new common_1.UnauthorizedException('User information not found in request');
        }
        return this.reportService.createAndSaveReport(organizationId, userId, {
            organizationId,
            reportType: 'EXECUTIVE_SUMMARY',
            period: body.period,
        });
    }
    async generateAuditTrail(req, body) {
        const organizationId = req.user?.organizationId;
        const userId = req.user?.id;
        if (!organizationId || !userId) {
            throw new common_1.UnauthorizedException('User information not found in request');
        }
        return this.reportService.createAndSaveReport(organizationId, userId, {
            organizationId,
            reportType: 'AUDIT_TRAIL',
            period: body.period,
        });
    }
    async generateComplianceStatus(req, body) {
        const organizationId = req.user?.organizationId;
        const userId = req.user?.id;
        if (!organizationId || !userId) {
            throw new common_1.UnauthorizedException('User information not found in request');
        }
        return this.reportService.createAndSaveReport(organizationId, userId, {
            organizationId,
            reportType: 'COMPLIANCE_STATUS',
            period: body.period,
        });
    }
    async generateRiskAssessment(req, body) {
        const organizationId = req.user?.organizationId;
        const userId = req.user?.id;
        if (!organizationId || !userId) {
            throw new common_1.UnauthorizedException('User information not found in request');
        }
        return this.reportService.createAndSaveReport(organizationId, userId, {
            organizationId,
            reportType: 'RISK_ASSESSMENT',
            period: body.period,
        });
    }
    async downloadExecutiveSummaryPdf(req, res) {
        const organizationId = req.user?.organizationId;
        if (!organizationId) {
            throw new common_1.UnauthorizedException('Organization ID not found in request');
        }
        const buffer = await this.reportService.generateExecutiveSummaryPdf(organizationId);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="executive-summary.pdf"',
            'Content-Length': buffer.length,
        });
        return new common_1.StreamableFile(buffer);
    }
    async downloadAuditReportPdf(req, res) {
        const organizationId = req.user?.organizationId;
        if (!organizationId) {
            throw new common_1.UnauthorizedException('Organization ID not found in request');
        }
        const buffer = await this.reportService.generateAuditReportPdf(organizationId);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="audit-report.pdf"',
            'Content-Length': buffer.length,
        });
        return new common_1.StreamableFile(buffer);
    }
    async downloadControlMatrixExcel(req, res) {
        const organizationId = req.user?.organizationId;
        if (!organizationId) {
            throw new common_1.UnauthorizedException('Organization ID not found in request');
        }
        const buffer = await this.reportService.generateControlMatrixExcel(organizationId);
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename="control-matrix.xlsx"',
            'Content-Length': buffer.length,
        });
        return new common_1.StreamableFile(buffer);
    }
    async downloadRiskRegisterPdf(req, res) {
        const organizationId = req.user?.organizationId;
        if (!organizationId) {
            throw new common_1.UnauthorizedException('Organization ID not found in request');
        }
        const buffer = await this.reportService.generateRiskRegisterPdf(organizationId);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="risk-register.pdf"',
            'Content-Length': buffer.length,
        });
        return new common_1.StreamableFile(buffer);
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Post)('generate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "generateReport", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "listReports", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getReport", null);
__decorate([
    (0, common_1.Patch)(':id/finalize'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "finalizeReport", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "deleteReport", null);
__decorate([
    (0, common_1.Post)('executive-summary'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "generateExecutiveSummary", null);
__decorate([
    (0, common_1.Post)('audit-trail'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "generateAuditTrail", null);
__decorate([
    (0, common_1.Post)('compliance-status'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "generateComplianceStatus", null);
__decorate([
    (0, common_1.Post)('risk-assessment'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "generateRiskAssessment", null);
__decorate([
    (0, common_1.Get)('executive-summary/pdf'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Response)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "downloadExecutiveSummaryPdf", null);
__decorate([
    (0, common_1.Get)('audit-report/pdf'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Response)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "downloadAuditReportPdf", null);
__decorate([
    (0, common_1.Get)('control-matrix/excel'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Response)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "downloadControlMatrixExcel", null);
__decorate([
    (0, common_1.Get)('risk-register/pdf'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Response)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "downloadRiskRegisterPdf", null);
exports.ReportsController = ReportsController = __decorate([
    (0, common_1.Controller)('reports'),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map