import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface ComplianceMetrics {
  overallScore: number; // 0-100
  byFramework: Record<string, number>;
  byControl: Record<string, number>;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: Date;
  summary: {
    total: number;
    compliant: number;
    nonCompliant: number;
    incomplete: number;
  };
}

@Injectable()
export class ComplianceService {
  constructor(private prisma: PrismaService) {}

  async calculateComplianceScore(organizationId: string): Promise<ComplianceMetrics> {
    const controls = await (this.prisma as any).control.findMany({
      where: { organizationId },
      include: {
        evidence: true,
        evidenceTasks: {
          where: { organizationId },
        },
        frameworkMappings: {
          include: {
            framework: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (controls.length === 0) {
      return {
        overallScore: 0,
        byFramework: {},
        byControl: {},
        trend: 'stable',
        lastUpdated: new Date(),
        summary: {
          total: 0,
          compliant: 0,
          nonCompliant: 0,
          incomplete: 0,
        },
      };
    }

    const controlScores: Record<string, number> = {};
    const frameworkScores: Record<string, number[]> = {};
    let compliant = 0;
    let nonCompliant = 0;
    let incomplete = 0;

    // Calculate per-control compliance
    for (const control of controls) {
      const score = this.calculateControlCompliance(
        (control as any).evidence,
        (control as any).evidenceTasks,
        (control as any).status,
      );
      controlScores[control.id] = score;

      // Categorize compliance status
      if (score >= 80) {
        compliant++;
      } else if (score < 40) {
        nonCompliant++;
      } else {
        incomplete++;
      }

      // Group by frameworks
      for (const mapping of (control as any).frameworkMappings) {
        const frameworkName = mapping.framework.name;
        if (!frameworkScores[frameworkName]) {
          frameworkScores[frameworkName] = [];
        }
        frameworkScores[frameworkName].push(score);
      }
    }

    // Calculate framework averages
    const byFramework: Record<string, number> = {};
    for (const [framework, scores] of Object.entries(frameworkScores)) {
      byFramework[framework] = Math.round(
        scores.reduce((a, b) => a + b, 0) / scores.length,
      );
    }

    // Calculate overall score
    const allScores = Object.values(controlScores);
    const overallScore =
      allScores.length > 0
        ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
        : 0;

    return {
      overallScore,
      byFramework,
      byControl: controlScores,
      trend: 'stable',
      lastUpdated: new Date(),
      summary: {
        total: controls.length,
        compliant,
        nonCompliant,
        incomplete,
      },
    };
  }

  private calculateControlCompliance(
    evidences: any[],
    tasks: any[],
    status: string,
  ): number {
    let score = 0;

    // Status contribution (0-40 points)
    const statusScores: Record<string, number> = {
      DRAFT: 0,
      PENDING_EVIDENCE: 10,
      EVIDENCE_SUBMITTED: 20,
      INTERNAL_REVIEW: 30,
      INTERNAL_APPROVED: 40,
      EXTERNAL_REVIEW: 35,
    };
    score += statusScores[status] || 0;

    // Evidence count (0-30 points)
    const countScore = Math.min(evidences.length * 5, 30);
    score += countScore;

    // Task completion (0-20 points)
    if (tasks.length > 0) {
      const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
      const taskScore = Math.round((completedTasks / tasks.length) * 20);
      score += taskScore;
    }

    // Evidence recency (0-10 points)
    if (evidences.length > 0) {
      const latestEvidence = evidences.reduce((latest, ev) =>
        new Date(ev.createdAt) > new Date(latest.createdAt) ? ev : latest,
      );
      const daysSinceUpload = Math.floor(
        (Date.now() - new Date(latestEvidence.createdAt).getTime()) /
          (1000 * 60 * 60 * 24),
      );

      if (daysSinceUpload <= 30) {
        score += 10; // Recent
      } else if (daysSinceUpload <= 90) {
        score += 7; // Moderate
      } else if (daysSinceUpload <= 180) {
        score += 3; // Stale
      }
    }

    return Math.min(Math.max(score, 0), 100);
  }

  async getFrameworkCompliance(
    organizationId: string,
    frameworkId: string,
  ): Promise<Record<string, number>> {
    const controls = await (this.prisma as any).control.findMany({
      where: {
        organizationId,
        frameworkMappings: {
          some: {
            frameworkId,
          },
        },
      },
      include: {
        evidence: true,
        evidenceTasks: {
          where: { organizationId },
        },
      },
    });

    const controlScores: Record<string, number> = {};

    for (const control of controls) {
      const score = this.calculateControlCompliance(
        (control as any).evidence,
        (control as any).evidenceTasks,
        (control as any).status,
      );
      controlScores[control.controlCode] = score;
    }

    return controlScores;
  }

  async getComplianceTrend(
    organizationId: string,
    days: number = 30,
  ): Promise<Array<{ date: Date; score: number }>> {
    // Query audit logs or score snapshots from the past N days
    // For now, return current score as baseline
    const metrics = await this.calculateComplianceScore(organizationId);
    return [
      {
        date: new Date(),
        score: metrics.overallScore,
      },
    ];
  }
}
