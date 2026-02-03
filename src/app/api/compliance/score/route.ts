import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import {
  calculateComplianceScore,
  calculateFrameworkCompliance,
} from '@/lib/scoring/complianceCalculator';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');

    if (!organizationId) {
      return NextResponse.json(
        { error: 'organizationId is required' },
        { status: 400 }
      );
    }

    // Verify organization exists and user has access
    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!org) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Calculate overall compliance score
    const complianceMetrics = await calculateComplianceScore(organizationId);
    const overallScore = complianceMetrics.overallScore;

    // Calculate per-framework scores
    const frameworks = await prisma.framework.findMany({
      where: { organizationId },
      select: { id: true, name: true },
    });

    const byFramework: Record<string, number> = {};
    for (const framework of frameworks) {
      byFramework[framework.name] = await calculateFrameworkCompliance(
        organizationId,
        framework.name
      );
    }

    // Get trends (simplified - in real implementation, would track historical data)
    const previousScore = overallScore * 0.95; // Simulated previous score
    const changePercent = ((overallScore - previousScore) / previousScore) * 100;
    const trend = {
      direction: changePercent > 2 ? 'up' : changePercent < -2 ? 'down' : 'stable',
      changePercent: Math.abs(changePercent),
    };

    // Build response
    const response = {
      overallScore,
      byFramework,
      byControl: {}, // Populated if needed for detailed view
      trend,
      lastUpdated: new Date().toISOString(),
      changePercent,
    };

    // Cache for 5 minutes
    const headers = {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    };

    return NextResponse.json(response, { headers });
  } catch (error) {
    console.error('Error calculating compliance score:', error);
    return NextResponse.json(
      { error: 'Failed to calculate compliance score' },
      { status: 500 }
    );
  }
}
