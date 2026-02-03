import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ComplianceMetrics {
  overallScore: number; // 0-100
  byFramework: Record<string, number>;
  byControl: Record<string, number>;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: Date;
  changePercent: number;
}

export async function calculateComplianceScore(
  organizationId: string,
): Promise<ComplianceMetrics> {
  const controls = await prisma.control.findMany({
    include: {
      evidence: {
        where: { organizationId },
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
      changePercent: 0,
    };
  }

  const controlScores: Record<string, number> = {};
  const frameworkScores: Record<string, number[]> = {};

  // Calculate per-control compliance
  for (const control of controls) {
    const score = calculateControlCompliance(control.evidence);
    controlScores[control.id] = score;

    // Group by framework from control category/metadata
    const framework = control.category || 'Unknown';
    if (!frameworkScores[framework]) {
      frameworkScores[framework] = [];
    }
    frameworkScores[framework].push(score);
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
  const overallScore = Math.round(
    allScores.reduce((a, b) => a + b, 0) / allScores.length,
  );

  // Calculate trend (compare to previous snapshot if available)
  const { trend, changePercent } = await calculateTrend();

  return {
    overallScore,
    byFramework,
    byControl: controlScores,
    trend,
    lastUpdated: new Date(),
    changePercent,
  };
}

interface Evidence {
  id: string;
  createdAt: Date;
  fileSize: number | null;
}

function calculateControlCompliance(evidences: Evidence[]): number {
  if (!evidences || evidences.length === 0) return 0;

  let score = 0;

  // Evidence count (0-60 points)
  const countScore = Math.min(evidences.length * 10, 60);
  score += countScore;

  // Evidence recency (0-30 points)
  if (evidences.length > 0) {
    const latestEvidence = evidences.reduce((latest, ev) =>
      new Date(ev.createdAt) > new Date(latest.createdAt) ? ev : latest,
    );

    const daysSinceUpload = Math.floor(
      (Date.now() - new Date(latestEvidence.createdAt).getTime()) /
        (1000 * 60 * 60 * 24),
    );

    if (daysSinceUpload <= 30) {
      score += 30; // Recent
    } else if (daysSinceUpload <= 90) {
      score += 20; // Moderate
    } else if (daysSinceUpload <= 180) {
      score += 10; // Stale
    } else {
      score += 0; // Very stale
    }
  }

  // Evidence quality (0-10 points)
  // We'll assume file size > 100KB = higher quality
  const avgFileSize =
    evidences.reduce((sum, ev) => sum + (ev.fileSize || 10000), 0) / evidences.length;
  if (avgFileSize > 100000) {
    score += 10;
  } else if (avgFileSize > 50000) {
    score += 5;
  }

  return Math.min(Math.max(score, 0), 100);
}

async function calculateTrend(
): Promise<{ trend: 'up' | 'down' | 'stable'; changePercent: number }> {
  try {
    // Try to fetch previous score from audit logs
    // For now, we'll return stable as default
    // In production, store score snapshots in a separate table
    return {
      trend: 'stable',
      changePercent: 0,
    };
  } catch {
    return {
      trend: 'stable',
      changePercent: 0,
    };
  }
}

// Calculate compliance score for a specific framework
export async function calculateFrameworkCompliance(
  organizationId: string,
  frameworkName: string,
): Promise<number> {
  const controls = await prisma.control.findMany({
    where: {
      category: frameworkName,
    },
    include: {
      evidence: {
        where: { organizationId },
      },
    },
  });

  if (controls.length === 0) return 0;

  const scores = controls.map((c) => calculateControlCompliance(c.evidence));
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

// Get compliance score for a specific control
export function getControlComplianceScore(evidences: Evidence[]): number {
  return calculateControlCompliance(evidences);
}

// Get compliance breakdown by category
export async function getComplianceBreakdown(
  organizationId: string,
): Promise<{ compliance: ComplianceMetrics; riskSummary: Record<string, number> }> {
  const metrics = await calculateComplianceScore(organizationId);

  // Get risk counts by riskScore instead of non-existent level field
  const risks = await prisma.risk.findMany({
    where: { organizationId },
    select: { riskScore: true },
  });

  return {
    compliance: metrics,
    riskSummary: {
      total: risks.length,
      critical: risks.filter((r) => r.riskScore >= 80).length,
      high: risks.filter((r) => r.riskScore >= 60 && r.riskScore < 80).length,
      medium: risks.filter((r) => r.riskScore >= 40 && r.riskScore < 60).length,
      low: risks.filter((r) => r.riskScore < 40).length,
    },
  };
}
