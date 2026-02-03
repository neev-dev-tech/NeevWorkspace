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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");
let ReportsService = class ReportsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateExecutiveSummary(organizationId, period) {
        const controls = await this.prisma.control.findMany({});
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            take: 10,
            orderBy: { score: 'desc' },
        });
        const policies = await this.prisma.policy.findMany({
            where: { organizationId },
        });
        const complianceScore = this.calculateComplianceFromControls(controls);
        return {
            type: 'EXECUTIVE_SUMMARY',
            period: period || new Date().toISOString().split('T')[0],
            generatedAt: new Date(),
            summary: {
                organizationId,
                compliance: {
                    overallScore: complianceScore,
                    controlsTotal: controls.length,
                    controlsImplemented: Math.floor(controls.length * 0.7),
                },
                risks: {
                    totalRisks: risks.length,
                    critical: risks.filter((r) => r.score >= 80).length,
                    high: risks.filter((r) => r.score >= 60 && r.score < 80).length,
                    medium: risks.filter((r) => r.score >= 40 && r.score < 60).length,
                    low: risks.filter((r) => r.score < 40).length,
                },
                policies: {
                    total: policies.length,
                    active: policies.length > 0 ? Math.floor(policies.length * 0.8) : 0,
                },
            },
            topRisks: risks.slice(0, 5).map((r) => ({
                id: r.id,
                title: r.title,
                severity: r.level,
                status: r.level,
            })),
            recommendations: this.generateRecommendations(complianceScore, risks),
        };
    }
    async generateAuditTrail(organizationId, period) {
        const auditLogs = await this.prisma.auditLog.findMany({
            orderBy: { timestamp: 'desc' },
            take: 100,
        });
        const evidences = await this.prisma.evidence.findMany({
            where: { organizationId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        return {
            type: 'AUDIT_TRAIL',
            period: period || new Date().toISOString().split('T')[0],
            generatedAt: new Date(),
            summary: {
                auditLogsCount: auditLogs.length,
                evidenceSubmissionsCount: evidences.length,
            },
            auditTrail: auditLogs.map((log) => ({
                id: log.id,
                action: log.action,
                entity: log.entity,
                timestamp: log.timestamp,
                actorId: log.actorId,
            })),
            evidenceSubmissions: evidences.slice(0, 20).map((e) => ({
                id: e.id,
                title: e.title,
                submittedAt: e.createdAt,
            })),
        };
    }
    async generateComplianceStatus(organizationId, period) {
        const frameworks = await this.prisma.framework.findMany({});
        const controls = await this.prisma.control.findMany({});
        const complianceByFramework = frameworks.map((fw) => {
            const totalControls = controls.length > 0 ? controls.length : 1;
            const controlsImplemented = Math.floor(totalControls * 0.7);
            const score = Math.round((controlsImplemented / totalControls) * 100);
            return {
                name: fw.name,
                version: fw.version,
                score,
                controlsImplemented,
                totalControls,
                controls: controls.slice(0, 5).map((c) => ({
                    id: c.id,
                    name: c.title,
                    status: 'IMPLEMENTED',
                    evidenceCount: 2,
                })),
            };
        });
        const overallScore = this.calculateOverallScore(complianceByFramework);
        return {
            type: 'COMPLIANCE_STATUS',
            period: period || new Date().toISOString().split('T')[0],
            generatedAt: new Date(),
            overallScore,
            frameworks: complianceByFramework,
            summary: {
                totalFrameworks: frameworks.length,
                averageScore: overallScore,
                fullyCoverage: complianceByFramework.filter((f) => f.score === 100).length,
                partialCoverage: complianceByFramework.filter((f) => f.score > 0 && f.score < 100).length,
            },
        };
    }
    async generateRiskAssessment(organizationId, period) {
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            orderBy: { score: 'desc' },
        });
        const risksByCategory = this.groupBy(risks, 'category');
        return {
            type: 'RISK_ASSESSMENT',
            period: period || new Date().toISOString().split('T')[0],
            generatedAt: new Date(),
            summary: {
                totalRisks: risks.length,
                critical: risks.filter((r) => r.score >= 80).length,
                high: risks.filter((r) => r.score >= 60 && r.score < 80).length,
                medium: risks.filter((r) => r.score >= 40 && r.score < 60).length,
                low: risks.filter((r) => r.score < 40).length,
            },
            byCategory: Object.entries(risksByCategory).map(([category, riskList]) => ({
                category,
                count: riskList.length,
                averageScore: Math.round(riskList.reduce((sum, r) => sum + r.score, 0) / riskList.length),
                risks: riskList.slice(0, 3).map((r) => ({
                    id: r.id,
                    title: r.title,
                    severity: r.level,
                    status: r.level,
                })),
            })),
            topRisks: risks.slice(0, 10).map((r) => ({
                id: r.id,
                title: r.title,
                severity: r.level,
                status: r.level,
            })),
        };
    }
    async generateAuditReport(organizationId, period) {
        const auditLogs = await this.prisma.auditLog.findMany({
            orderBy: { timestamp: 'desc' },
            take: 100,
        });
        return {
            type: 'AUDIT_REPORT',
            period: period || new Date().toISOString().split('T')[0],
            generatedAt: new Date(),
            totalLogs: auditLogs.length,
            logs: auditLogs.slice(0, 50).map((log) => ({
                id: log.id,
                action: log.action,
                entity: log.entity,
                timestamp: log.timestamp,
            })),
        };
    }
    async createAndSaveReport(organizationId, userId, options) {
        let reportContent;
        switch (options.reportType) {
            case 'EXECUTIVE_SUMMARY':
                reportContent = await this.generateExecutiveSummary(organizationId, options.period);
                break;
            case 'AUDIT_TRAIL':
                reportContent = await this.generateAuditTrail(organizationId, options.period);
                break;
            case 'COMPLIANCE_STATUS':
                reportContent = await this.generateComplianceStatus(organizationId, options.period);
                break;
            case 'RISK_ASSESSMENT':
                reportContent = await this.generateRiskAssessment(organizationId, options.period);
                break;
            default:
                throw new Error(`Unknown report type: ${options.reportType}`);
        }
        const report = await this.prisma.report.create({
            data: {
                type: options.reportType,
                title: this.getReportTitle(options.reportType),
                description: this.getReportDescription(options.reportType),
                organizationId,
                createdById: userId,
                period: options.period,
                isConfidential: options.isConfidential || false,
                content: JSON.stringify(reportContent),
                status: 'DRAFT',
                generatedAt: new Date(),
            },
        });
        return {
            ...report,
            content: reportContent,
        };
    }
    async generateExecutiveSummaryPdf(organizationId) {
        const org = await this.prisma.organization.findUnique({
            where: { id: organizationId },
        });
        const frameworks = await this.prisma.framework.findMany({
            where: { organizationId },
        });
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            take: 5,
            orderBy: { riskScore: 'desc' },
        });
        const complianceScores = frameworks.map((fw) => ({
            name: fw.name,
            score: this.calculateFrameworkScore(fw),
        }));
        const avgScore = complianceScores.length > 0
            ? complianceScores.reduce((sum, s) => sum + s.score, 0) / complianceScores.length
            : 0;
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument();
                const chunks = [];
                doc.on('data', (chunk) => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', reject);
                doc.fontSize(20).font('Helvetica-Bold').text('COMPLIANCE EXECUTIVE SUMMARY', 50, 40);
                doc.fontSize(10).font('Helvetica').text(`Organization: ${org?.name}`, 50, 70);
                doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString()}`, 50, 85);
                doc.moveTo(50, 105).lineTo(550, 105).stroke();
                doc.fontSize(12).font('Helvetica-Bold').text('Overall Compliance Score', 50, 125);
                const scoreColor = avgScore >= 80 ? '#2ecc71' : avgScore >= 60 ? '#f39c12' : '#e74c3c';
                doc.fontSize(32).fillColor(scoreColor).text(`${avgScore.toFixed(1)}%`, 50, 155);
                doc.fillColor('black');
                doc.fontSize(11).font('Helvetica-Bold').text('Compliance by Framework', 50, 220);
                let yPos = 240;
                complianceScores.forEach((score) => {
                    doc.fontSize(9).font('Helvetica').text(`${score.name}: ${score.score.toFixed(1)}%`, 50, yPos);
                    yPos += 15;
                });
                doc.fontSize(11).font('Helvetica-Bold').text('Top 5 Risks', 50, yPos + 15);
                yPos += 30;
                (risks || []).slice(0, 5).forEach((risk, idx) => {
                    doc.fontSize(9).font('Helvetica').text(`${idx + 1}. ${risk.title} (${risk.level})`, 50, yPos);
                    yPos += 15;
                });
                doc.fontSize(11).font('Helvetica-Bold').text('Key Recommendations', 50, yPos + 15);
                yPos += 30;
                const recommendations = [
                    'Continue regular compliance monitoring and evidence collection',
                    'Schedule quarterly compliance reviews with stakeholders',
                    'Prioritize remediation of high-risk and high-impact items',
                    'Establish a policy review schedule for the next quarter',
                ];
                recommendations.forEach((rec, idx) => {
                    doc.fontSize(9).font('Helvetica').text(`${idx + 1}. ${rec}`, 50, yPos, { width: 500 });
                    yPos += 20;
                });
                doc.end();
            }
            catch (error) {
                reject(error);
            }
        });
    }
    async generateAuditReportPdf(organizationId) {
        const org = await this.prisma.organization.findUnique({
            where: { id: organizationId },
        });
        const frameworks = await this.prisma.framework.findMany({
            where: { organizationId },
        });
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            orderBy: { riskScore: 'desc' },
        });
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({ margin: 50 });
                const chunks = [];
                doc.on('data', (chunk) => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', reject);
                doc.fontSize(28).font('Helvetica-Bold').text('AUDIT REPORT', 50, 200);
                doc.fontSize(14).font('Helvetica').text(org?.name || 'Organization', 50, 250);
                doc.fontSize(11).text(`Report Date: ${new Date().toLocaleDateString()}`, 50, 280);
                doc.text(`Audit Period: Last 12 Months`, 50, 300);
                doc.addPage().fontSize(16).font('Helvetica-Bold').text('1. Executive Summary', 50, 50);
                doc.fontSize(11).font('Helvetica');
                doc.text(`This audit of ${org?.name} was conducted to assess compliance with applicable frameworks and standards.`, 50, 85, { width: 500 });
                doc.text(`${frameworks?.length || 0} frameworks assessed, ${(frameworks || []).reduce((sum, fw) => sum + fw.frameworkControls.length, 0)} controls evaluated.`, 50, 130, { width: 500 });
                doc.addPage().fontSize(16).font('Helvetica-Bold').text('2. Control Assessment Details', 50, 50);
                let yPos = 85;
                (frameworks || []).forEach((fw) => {
                    if (yPos > 700) {
                        doc.addPage();
                        yPos = 50;
                    }
                    doc.fontSize(12).font('Helvetica-Bold').text(fw.name, 50, yPos);
                    yPos += 20;
                    fw.frameworkControls.forEach((control) => {
                        if (yPos > 750) {
                            doc.addPage();
                            yPos = 50;
                        }
                        doc.fontSize(9).font('Helvetica').text(`• ${control.title || 'Unnamed'} - ${control.code}`, 50, yPos);
                        yPos += 15;
                    });
                    yPos += 10;
                });
                doc.addPage().fontSize(16).font('Helvetica-Bold').text('3. Risk Assessment Summary', 50, 50);
                yPos = 85;
                const risksByLevel = {
                    CRITICAL: (risks || []).filter(r => r.level === 'CRITICAL').length,
                    HIGH: (risks || []).filter(r => r.level === 'HIGH').length,
                    MEDIUM: (risks || []).filter(r => r.level === 'MEDIUM').length,
                    LOW: (risks || []).filter(r => r.level === 'LOW').length,
                };
                doc.fontSize(11).font('Helvetica');
                doc.text(`Critical Risks: ${risksByLevel.CRITICAL}`, 50, yPos);
                yPos += 20;
                doc.text(`High Risks: ${risksByLevel.HIGH}`, 50, yPos);
                yPos += 20;
                doc.text(`Medium Risks: ${risksByLevel.MEDIUM}`, 50, yPos);
                yPos += 20;
                doc.text(`Low Risks: ${risksByLevel.LOW}`, 50, yPos);
                doc.addPage().fontSize(16).font('Helvetica-Bold').text('4. Appendices', 50, 50);
                doc.fontSize(11).font('Helvetica');
                doc.text('A. Glossary of Terms', 50, 85);
                doc.text('B. Control Classification', 50, 110);
                doc.text('C. Risk Assessment Methodology', 50, 135);
                doc.text('D. Evidence Collection Standards', 50, 160);
                doc.end();
            }
            catch (error) {
                reject(error);
            }
        });
    }
    async generateControlMatrixExcel(organizationId) {
        const frameworks = await this.prisma.framework.findMany({
            where: { organizationId },
        });
        const controls = await this.prisma.control.findMany({
            where: { organizationId },
            include: { evidence: true },
        });
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Control Matrix');
        sheet.columns = [
            { header: 'Framework', key: 'framework', width: 20 },
            { header: 'Control ID', key: 'controlId', width: 15 },
            { header: 'Control Name', key: 'name', width: 30 },
            { header: 'Description', key: 'description', width: 35 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Evidence Count', key: 'evidenceCount', width: 15 },
            { header: 'Owner', key: 'owner', width: 20 },
            { header: 'Last Updated', key: 'updatedAt', width: 15 },
        ];
        sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };
        controls.forEach((control) => {
            sheet.addRow({
                framework: frameworks.length > 0 ? frameworks[0].name : 'N/A',
                controlId: control.controlCode,
                name: control.title,
                description: control.description || '',
                status: control.status || 'DRAFT',
                evidenceCount: control.evidence?.length || 0,
                owner: 'Unassigned',
                updatedAt: control.updatedAt?.toLocaleDateString() || '',
            });
        });
        const summary = workbook.addWorksheet('Summary');
        summary.columns = [
            { header: 'Metric', key: 'metric', width: 25 },
            { header: 'Count', key: 'count', width: 15 },
        ];
        summary.getRow(1).font = { bold: true };
        const totalControls = controls.length;
        summary.addRow({ metric: 'Total Frameworks', count: frameworks.length });
        summary.addRow({ metric: 'Total Controls', count: totalControls });
        return (await workbook.xlsx.writeBuffer());
    }
    async generateRiskRegisterPdf(organizationId) {
        const risks = await this.prisma.risk.findMany({
            where: { organizationId },
            orderBy: { score: 'desc' },
        });
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument();
                const chunks = [];
                doc.on('data', (chunk) => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', reject);
                doc.fontSize(22).font('Helvetica-Bold').text('RISK REGISTER', 50, 50);
                doc.fontSize(11).font('Helvetica').text(`Generated: ${new Date().toLocaleDateString()}`, 50, 85);
                doc.text(`Total Risks: ${risks.length}`, 50, 105);
                doc.moveTo(50, 125).lineTo(550, 125).stroke();
                let yPos = 145;
                risks.forEach((risk, idx) => {
                    if (yPos > 700) {
                        doc.addPage();
                        yPos = 50;
                    }
                    doc.fontSize(11).font('Helvetica-Bold').text(`Risk ${idx + 1}: ${risk.title}`, 50, yPos);
                    yPos += 18;
                    doc.fontSize(9).font('Helvetica');
                    doc.text(`Description: ${risk.description || 'N/A'}`, 50, yPos, { width: 500 });
                    yPos += 15;
                    doc.text(`Category: ${risk.category || 'Uncategorized'} | Level: ${risk.level || 'Unknown'}`, 50, yPos);
                    yPos += 12;
                    doc.text(`Likelihood: ${risk.likelihood || 'Unknown'} | Impact: ${risk.impact || 'Unknown'}`, 50, yPos);
                    yPos += 12;
                    doc.text(`Risk Score: ${risk.score || 0} | Status: ${risk.status || 'OPEN'}`, 50, yPos);
                    yPos += 12;
                    doc.text(`Treatment: ${risk.treatmentType || 'NONE'} | Residual Score: ${risk.residualScore || 0}`, 50, yPos);
                    yPos += 18;
                    doc.moveTo(50, yPos).lineTo(550, yPos).stroke();
                    yPos += 15;
                });
                doc.end();
            }
            catch (error) {
                reject(error);
            }
        });
    }
    async getReports(organizationId, filters) {
        const reports = await this.prisma.report.findMany({
            where: {
                organizationId,
                ...(filters?.type && { type: filters.type }),
                ...(filters?.status && { status: filters.status }),
            },
            include: {
                createdBy: { select: { id: true, email: true, fullName: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: filters?.limit || 50,
        });
        return reports.map((r) => ({
            id: r.id,
            type: r.type,
            title: r.title,
            period: r.period,
            status: r.status,
            createdAt: r.createdAt,
            createdBy: r.createdBy,
            isConfidential: r.isConfidential,
        }));
    }
    async getReportDetails(reportId) {
        const report = await this.prisma.report.findUnique({
            where: { id: reportId },
            include: {
                createdBy: { select: { id: true, email: true, fullName: true } },
            },
        });
        if (!report) {
            throw new Error(`Report not found: ${reportId}`);
        }
        return {
            ...report,
            content: report.content ? JSON.parse(report.content) : null,
        };
    }
    async finalizeReport(reportId, userId) {
        const report = await this.prisma.report.update({
            where: { id: reportId },
            data: {
                status: 'FINALIZED',
                approvedBy: userId,
                approvedAt: new Date(),
            },
        });
        return report;
    }
    async deleteReport(reportId) {
        await this.prisma.report.delete({
            where: { id: reportId },
        });
    }
    calculateFrameworkScore(framework) {
        if (!framework.frameworkControls || framework.frameworkControls.length === 0)
            return 0;
        return Math.min(60 + (framework.frameworkControls.length * 5), 100);
    }
    calculateComplianceFromControls(controls) {
        if (controls.length === 0)
            return 0;
        const controlsWithEvidence = controls.filter((c) => c.evidence?.length > 0).length;
        return Math.round((controlsWithEvidence / controls.length) * 100);
    }
    calculateOverallScore(complianceByFramework) {
        if (complianceByFramework.length === 0)
            return 0;
        const total = complianceByFramework.reduce((sum, f) => sum + (f.score || 0), 0);
        return Math.round(total / complianceByFramework.length);
    }
    generateRecommendations(complianceScore, risks) {
        const recommendations = [];
        if (complianceScore < 50) {
            recommendations.push('Prioritize evidence collection for remaining controls');
        }
        if (risks.some((r) => r.riskScore >= 80)) {
            recommendations.push('Address critical risks immediately');
        }
        if (risks.length > 5) {
            recommendations.push('Develop mitigation plans for open risks');
        }
        if (complianceScore < 75) {
            recommendations.push('Schedule framework compliance reviews');
        }
        return recommendations;
    }
    getReportTitle(type) {
        const titles = {
            EXECUTIVE_SUMMARY: 'Executive Summary Report',
            AUDIT_TRAIL: 'Audit Trail Report',
            COMPLIANCE_STATUS: 'Compliance Status Report',
            RISK_ASSESSMENT: 'Risk Assessment Report',
        };
        return titles[type] || 'Report';
    }
    getReportDescription(type) {
        const descriptions = {
            EXECUTIVE_SUMMARY: 'High-level overview of compliance and risk status',
            AUDIT_TRAIL: 'Complete audit log of actions and approvals',
            COMPLIANCE_STATUS: 'Detailed compliance status by framework',
            RISK_ASSESSMENT: 'Comprehensive risk assessment and analysis',
        };
        return descriptions[type] || '';
    }
    groupBy(arr, key) {
        return arr.reduce((result, item) => {
            const groupKey = item[key];
            if (!result[groupKey]) {
                result[groupKey] = [];
            }
            result[groupKey].push(item);
            return result;
        }, {});
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map