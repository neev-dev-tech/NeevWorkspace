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
exports.PolicyTemplatesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PolicyTemplatesService = class PolicyTemplatesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, userId) {
        return this.prisma.policyTemplate.create({
            data: {
                ...dto,
                sections: Array.isArray(dto.sections) ? dto.sections : [],
                createdById: userId,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
        });
    }
    async findAll(filters) {
        const where = {};
        if (filters?.framework) {
            where.framework = filters.framework;
        }
        if (filters?.category) {
            where.category = filters.category;
        }
        if (filters?.isPublished !== undefined) {
            where.isPublished = filters.isPublished;
        }
        return this.prisma.policyTemplate.findMany({
            where,
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async findById(id) {
        const template = await this.prisma.policyTemplate.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
        });
        if (!template) {
            throw new common_1.NotFoundException(`Policy template with id ${id} not found`);
        }
        return template;
    }
    async update(id, dto) {
        const template = await this.findById(id);
        return this.prisma.policyTemplate.update({
            where: { id },
            data: {
                ...dto,
                sections: dto.sections ? Array.isArray(dto.sections) ? dto.sections : [] : template.sections,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
        });
    }
    async delete(id) {
        await this.findById(id);
        return this.prisma.policyTemplate.delete({
            where: { id },
        });
    }
    async publish(id) {
        const template = await this.findById(id);
        if (template.isPublished) {
            throw new common_1.BadRequestException('Template is already published');
        }
        return this.prisma.policyTemplate.update({
            where: { id },
            data: {
                isPublished: true,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
        });
    }
    async unpublish(id) {
        const template = await this.findById(id);
        if (!template.isPublished) {
            throw new common_1.BadRequestException('Template is not published');
        }
        return this.prisma.policyTemplate.update({
            where: { id },
            data: {
                isPublished: false,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
        });
    }
    async duplicate(id, userId) {
        const template = await this.findById(id);
        const newTemplate = await this.prisma.policyTemplate.create({
            data: {
                name: `${template.name} (Copy)`,
                description: template.description,
                category: template.category,
                framework: template.framework,
                templateContent: template.templateContent,
                sections: template.sections,
                isPublished: false,
                version: template.version,
                createdById: userId,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
        });
        return newTemplate;
    }
    async getTemplatesByFramework(framework) {
        return this.prisma.policyTemplate.findMany({
            where: {
                framework,
                isPublished: true,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getCategories() {
        const templates = await this.prisma.policyTemplate.findMany({
            select: {
                category: true,
            },
            distinct: ['category'],
        });
        return templates.map((t) => t.category).filter(Boolean);
    }
};
exports.PolicyTemplatesService = PolicyTemplatesService;
exports.PolicyTemplatesService = PolicyTemplatesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PolicyTemplatesService);
//# sourceMappingURL=policy-templates.service.js.map