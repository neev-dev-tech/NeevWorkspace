import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RisksService {
  constructor(private prisma: PrismaService) {}

  // Get heatmap data: organized by impact and likelihood
  async getHeatmapData(organizationId: string) {
    const risks = await this.prisma.risk.findMany({
      where: { organizationId },
      select: {
        id: true,
        title: true,
        impact: true,
        likelihood: true,
        score: true,
        level: true,
      },
    });

    // Build 5x5 matrix
    const matrix = Array(5)
      .fill(null)
      .map(() => Array(5).fill(null));

    risks.forEach((risk) => {
      const x = risk.likelihood - 1; // 0-4
      const y = risk.impact - 1; // 0-4
      if (!matrix[y][x]) matrix[y][x] = [];
      matrix[y][x].push({
        id: risk.id,
        title: risk.title,
      });
    });

    // Add colors and create heatmap cells
    const heatmap = [];
    for (let impact = 1; impact <= 5; impact++) {
      for (let likelihood = 1; likelihood <= 5; likelihood++) {
        const score = impact * likelihood;
        let color = 'green';
        if (score >= 18) color = 'critical';
        else if (score >= 12) color = 'red';
        else if (score >= 6) color = 'yellow';

        heatmap.push({
          impact,
          likelihood,
          score,
          color,
          risks: matrix[impact - 1][likelihood - 1] || [],
        });
      }
    }

    return {
      heatmap,
      totalRisks: risks.length,
      criticalCount: risks.filter((r) => r.level === 'CRITICAL').length,
      highCount: risks.filter((r) => r.level === 'HIGH').length,
      mediumCount: risks.filter((r) => r.level === 'MEDIUM').length,
      lowCount: risks.filter((r) => r.level === 'LOW').length,
    };
  }

  // Get risk summary statistics
  async getRiskSummary(organizationId: string) {
    const risks = await this.prisma.risk.findMany({
      where: { organizationId },
      select: { level: true, score: true },
    });

    const avgScore = risks.length > 0 
      ? Math.round(risks.reduce((sum, r) => sum + r.score, 0) / risks.length)
      : 0;

    return {
      total: risks.length,
      critical: risks.filter((r) => r.level === 'CRITICAL').length,
      high: risks.filter((r) => r.level === 'HIGH').length,
      medium: risks.filter((r) => r.level === 'MEDIUM').length,
      low: risks.filter((r) => r.level === 'LOW').length,
      averageScore: avgScore,
    };
  }

  // Get all risks with filtering
  async getRisks(
    organizationId: string,
    filters?: { category?: string; level?: string },
  ) {
    const where: Prisma.RiskWhereInput = { organizationId };
    if (filters?.category) where.category = filters.category;
    if (filters?.level) where.level = filters.level as any;

    return this.prisma.risk.findMany({
      where,
      include: {
        owner: { select: { id: true, fullName: true, email: true } },
        mitigatingControls: { 
          include: { control: { select: { id: true, controlCode: true, title: true } } } 
        },
      },
      orderBy: { score: 'desc' },
    });
  }

  // Get single risk with full details
  async getRisk(id: string) {
    const risk = await this.prisma.risk.findUnique({
      where: { id },
      include: {
        owner: true,
        organization: { select: { id: true, name: true } },
        mitigatingControls: { 
          include: { control: true } 
        },
      },
    });

    if (!risk) throw new NotFoundException('Risk not found');
    return risk;
  }

  // Create new risk
  async createRisk(dto: any, organizationId: string) {
    const score = dto.impact * dto.likelihood;
    const level = this.calculateLevel(score);

    return this.prisma.risk.create({
      data: {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        impact: dto.impact,
        likelihood: dto.likelihood,
        score,
        level,
        ownerId: dto.ownerId,
        organizationId,
      },
      include: { owner: true },
    });
  }

  // Update risk
  async updateRisk(id: string, dto: any, organizationId: string) {
    const risk = await this.prisma.risk.findFirst({
      where: { id, organizationId },
    });

    if (!risk) throw new NotFoundException('Risk not found');

    const impact = dto.impact ?? risk.impact;
    const likelihood = dto.likelihood ?? risk.likelihood;
    const score = impact * likelihood;
    const level = this.calculateLevel(score);

    const residualImpact = dto.residualImpact ?? risk.residualImpact;
    const residualLikelihood = dto.residualLikelihood ?? risk.residualLikelihood;
    const residualScore =
      residualImpact && residualLikelihood
        ? residualImpact * residualLikelihood
        : null;

    return this.prisma.risk.update({
      where: { id },
      data: {
        title: dto.title ?? risk.title,
        description: dto.description ?? risk.description,
        category: dto.category ?? risk.category,
        impact,
        likelihood,
        score,
        level,
        treatmentType: dto.treatmentType ?? risk.treatmentType,
        treatmentStatus: dto.treatmentStatus ?? risk.treatmentStatus,
        mitigationPlan: dto.mitigationPlan ?? risk.mitigationPlan,
        residualImpact,
        residualLikelihood,
        residualScore,
      },
    });
  }

  // Delete risk
  async deleteRisk(id: string, organizationId: string) {
    const risk = await this.prisma.risk.findFirst({
      where: { id, organizationId },
    });

    if (!risk) throw new NotFoundException('Risk not found');

    return this.prisma.risk.delete({
      where: { id },
    });
  }

  // Link control to risk (mitigation)
  async linkControl(riskId: string, controlId: string, organizationId: string) {
    const risk = await this.prisma.risk.findFirst({
      where: { id: riskId, organizationId },
    });

    if (!risk) throw new NotFoundException('Risk not found');

    const control = await this.prisma.control.findUnique({
      where: { id: controlId },
    });

    if (!control) throw new NotFoundException('Control not found');

    return this.prisma.riskControlMapping.create({
      data: {
        riskId,
        controlId,
      },
    });
  }

  // Unlink control from risk
  async unlinkControl(riskId: string, controlId: string, organizationId: string) {
    const risk = await this.prisma.risk.findFirst({
      where: { id: riskId, organizationId },
    });

    if (!risk) throw new NotFoundException('Risk not found');

    return this.prisma.riskControlMapping.deleteMany({
      where: { riskId, controlId },
    });
  }

  // Legacy method for backward compatibility
  async create(data: any, userId: string, orgId: string) {
    return this.createRisk({ ...data, ownerId: userId }, orgId);
  }

  // Legacy method for backward compatibility
  async findAll(orgId: string) {
    return this.getRisks(orgId);
  }

  // Legacy method for backward compatibility
  async update(id: string, data: any, orgId: string) {
    return this.updateRisk(id, data, orgId);
  }

  private calculateLevel(score: number): 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' {
    if (score >= 18) return 'CRITICAL';
    if (score >= 12) return 'HIGH';
    if (score >= 6) return 'MEDIUM';
    return 'LOW';
  }
}
