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
exports.FrameworksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let FrameworksService = class FrameworksService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.framework.findMany({
            include: { _count: { select: { controls: true } } },
        });
    }
    async findOne(id) {
        return this.prisma.framework.findUnique({
            where: { id },
            include: { controls: true },
        });
    }
    async create(data) {
        return this.prisma.framework.create({ data });
    }
    async remove(id) {
        const framework = await this.prisma.framework.findUnique({
            where: { id },
            include: { _count: { select: { controls: true } } }
        });
        if (framework && framework._count.controls > 0) {
            throw new common_1.ConflictException('Cannot delete framework with existing controls');
        }
        return this.prisma.framework.delete({ where: { id } });
    }
};
exports.FrameworksService = FrameworksService;
exports.FrameworksService = FrameworksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FrameworksService);
//# sourceMappingURL=frameworks.service.js.map