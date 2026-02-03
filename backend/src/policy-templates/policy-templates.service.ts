import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePolicyTemplateDto } from './dto/create-policy-template.dto';
import { UpdatePolicyTemplateDto } from './dto/update-policy-template.dto';

@Injectable()
export class PolicyTemplatesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePolicyTemplateDto, userId: string) {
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

  async findAll(filters?: {
    framework?: string;
    category?: string;
    isPublished?: boolean;
  }) {
    const where: Record<string, unknown> = {};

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

  async findById(id: string) {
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
      throw new NotFoundException(`Policy template with id ${id} not found`);
    }

    return template;
  }

  async update(id: string, dto: UpdatePolicyTemplateDto) {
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

  async delete(id: string) {
    await this.findById(id); // Verify exists

    return this.prisma.policyTemplate.delete({
      where: { id },
    });
  }

  async publish(id: string) {
    const template = await this.findById(id);

    if (template.isPublished) {
      throw new BadRequestException('Template is already published');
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

  async unpublish(id: string) {
    const template = await this.findById(id);

    if (!template.isPublished) {
      throw new BadRequestException('Template is not published');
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

  async duplicate(id: string, userId: string) {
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

  async getTemplatesByFramework(framework: string) {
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

    return templates.map((t: { category: string | null }) => t.category).filter(Boolean);
  }
}
