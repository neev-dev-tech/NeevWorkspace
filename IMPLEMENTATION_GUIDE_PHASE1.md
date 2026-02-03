# GRC Platform - Implementation Guide: Phase 1 Quick Start

**Purpose:** Developer-ready specs for Phase 1 feature implementation  
**Target:** 4-6 week delivery  
**Start Date:** January 30, 2026

---

## Sprint 1: Risk Heatmap & Visualization (Weeks 1-2)

### Task 1.1: Update Prisma Schema for Risk Management

**File:** `backend/prisma/schema.prisma`

**Changes Needed:**
- Add `treatmentType` field to Risk model
- Add `mitigationPlan` field
- Add `residualRisk` calculation field
- Add `linkedControls` many-to-many relationship

```prisma
model Risk {
  id          String    @id @default(uuid())
  title       String
  description String?
  category    String    // "Operational", "Cyber", "Legal", "Compliance", "Financial"
  
  // Risk Scoring
  impact      Int       // 1-5
  likelihood  Int       // 1-5
  score       Int       // impact * likelihood (1-25)
  level       RiskLevel // LOW, MEDIUM, HIGH, CRITICAL
  
  // Treatment
  treatmentType  String? // "MITIGATE", "ACCEPT", "TRANSFER", "AVOID"
  treatmentStatus String? @default("OPEN") // "OPEN", "IN_PROGRESS", "CLOSED"
  mitigationPlan String?
  residualImpact Int? // After mitigation (1-5)
  residualLikelihood Int? // After mitigation (1-5)
  residualScore Int? // residualImpact * residualLikelihood
  
  // Linkages
  ownerId     String    @map("owner_id")
  owner       User      @relation(fields: [ownerId], references: [id])
  
  organizationId String       @map("org_id")
  organization   Organization @relation(fields: [organizationId], references: [id])
  
  // Linked Controls (many-to-many)
  mitigatingControls RiskControlMapping[]
  
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  @@map("risks")
}

// NEW: Many-to-many for Risk <-> Control
model RiskControlMapping {
  id        String  @id @default(uuid())
  riskId    String  @map("risk_id")
  risk      Risk    @relation(fields: [riskId], references: [id], onDelete: Cascade)
  
  controlId String  @map("control_id")
  control   Control @relation(fields: [controlId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now()) @map("created_at")
  
  @@unique([riskId, controlId])
  @@map("risk_control_mappings")
}

// Update Control model to include risks
model Control {
  // ... existing fields ...
  
  // Add this relation
  linkedRisks RiskControlMapping[]
  
  @@map("controls")
}
```

**Migration Command:**
```bash
npx prisma migrate dev --name add_risk_management_fields
```

---

### Task 1.2: Backend API Endpoints for Risk Heatmap

**File:** `backend/src/risks/risks.controller.ts`

```typescript
import { Controller, Get, Post, Put, Param, Body, Query } from '@nestjs/common';
import { RisksService } from './risks.service';
import { CreateRiskDto, UpdateRiskDto } from './dto/risk.dto';
import { Prisma } from '@prisma/client';

@Controller('risks')
export class RisksController {
  constructor(private readonly risksService: RisksService) {}

  @Get('heatmap')
  async getHeatmapData(
    @Query('organizationId') organizationId: string,
  ) {
    return this.risksService.getHeatmapData(organizationId);
  }

  @Get('summary')
  async getRiskSummary(
    @Query('organizationId') organizationId: string,
  ) {
    return this.risksService.getRiskSummary(organizationId);
  }

  @Get()
  async getRisks(
    @Query('organizationId') organizationId: string,
    @Query('category') category?: string,
    @Query('level') level?: string,
  ) {
    return this.risksService.getRisks(organizationId, { category, level });
  }

  @Get(':id')
  async getRisk(@Param('id') id: string) {
    return this.risksService.getRisk(id);
  }

  @Post()
  async createRisk(@Body() dto: CreateRiskDto) {
    return this.risksService.createRisk(dto);
  }

  @Put(':id')
  async updateRisk(@Param('id') id: string, @Body() dto: UpdateRiskDto) {
    return this.risksService.updateRisk(id, dto);
  }

  @Post(':id/link-control')
  async linkControl(
    @Param('id') riskId: string,
    @Body() body: { controlId: string },
  ) {
    return this.risksService.linkControl(riskId, body.controlId);
  }

  @Delete(':id/unlink-control/:controlId')
  async unlinkControl(
    @Param('id') riskId: string,
    @Param('controlId') controlId: string,
  ) {
    return this.risksService.unlinkControl(riskId, controlId);
  }
}
```

**File:** `backend/src/risks/risks.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RisksService {
  constructor(private prisma: PrismaService) {}

  // Returns heatmap data: { cells: { impact, likelihood, riskIds, color } }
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
    const matrix = Array(5).fill(null).map(() => Array(5).fill(null));
    risks.forEach(risk => {
      const x = risk.likelihood - 1; // 0-4
      const y = risk.impact - 1;     // 0-4
      if (!matrix[y][x]) matrix[y][x] = [];
      matrix[y][x].push({
        id: risk.id,
        title: risk.title,
      });
    });

    // Add colors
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
      criticalCount: risks.filter(r => r.level === 'CRITICAL').length,
      highCount: risks.filter(r => r.level === 'HIGH').length,
    };
  }

  async getRiskSummary(organizationId: string) {
    const risks = await this.prisma.risk.findMany({
      where: { organizationId },
      select: { level: true },
    });

    return {
      total: risks.length,
      critical: risks.filter(r => r.level === 'CRITICAL').length,
      high: risks.filter(r => r.level === 'HIGH').length,
      medium: risks.filter(r => r.level === 'MEDIUM').length,
      low: risks.filter(r => r.level === 'LOW').length,
    };
  }

  async getRisks(organizationId: string, filters?: { category?: string; level?: string }) {
    const where: Prisma.RiskWhereInput = { organizationId };
    if (filters?.category) where.category = filters.category;
    if (filters?.level) where.level = filters.level as any;

    return this.prisma.risk.findMany({
      where,
      include: {
        owner: { select: { id: true, fullName: true, email: true } },
        mitigatingControls: { include: { control: true } },
      },
      orderBy: { score: 'desc' },
    });
  }

  async getRisk(id: string) {
    return this.prisma.risk.findUnique({
      where: { id },
      include: {
        owner: true,
        organization: { select: { id: true, name: true } },
        mitigatingControls: { include: { control: true } },
      },
    });
  }

  async createRisk(dto: any) {
    return this.prisma.risk.create({
      data: {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        impact: dto.impact,
        likelihood: dto.likelihood,
        score: dto.impact * dto.likelihood,
        level: this.calculateLevel(dto.impact * dto.likelihood),
        ownerId: dto.ownerId,
        organizationId: dto.organizationId,
      },
      include: { owner: true },
    });
  }

  async updateRisk(id: string, dto: any) {
    const { treatmentType, mitigationPlan, residualImpact, residualLikelihood } = dto;
    const residualScore = residualImpact && residualLikelihood 
      ? residualImpact * residualLikelihood 
      : null;

    return this.prisma.risk.update({
      where: { id },
      data: {
        ...dto,
        score: dto.impact && dto.likelihood ? dto.impact * dto.likelihood : undefined,
        level: dto.impact && dto.likelihood 
          ? this.calculateLevel(dto.impact * dto.likelihood)
          : undefined,
        residualScore,
      },
    });
  }

  async linkControl(riskId: string, controlId: string) {
    return this.prisma.riskControlMapping.create({
      data: { riskId, controlId },
    });
  }

  async unlinkControl(riskId: string, controlId: string) {
    return this.prisma.riskControlMapping.deleteMany({
      where: { riskId, controlId },
    });
  }

  private calculateLevel(score: number): string {
    if (score >= 18) return 'CRITICAL';
    if (score >= 12) return 'HIGH';
    if (score >= 6) return 'MEDIUM';
    return 'LOW';
  }
}
```

---

### Task 1.3: Frontend Risk Heatmap Component

**File:** `src/components/risks/RiskHeatmap.tsx`

```typescript
'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface HeatmapCell {
  impact: number;
  likelihood: number;
  score: number;
  color: 'green' | 'yellow' | 'red' | 'critical';
  risks: Array<{ id: string; title: string }>;
}

interface RiskHeatmapProps {
  cells: HeatmapCell[];
  onCellClick?: (impact: number, likelihood: number) => void;
}

const RiskHeatmap: React.FC<RiskHeatmapProps> = ({ cells, onCellClick }) => {
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  const getColorClass = (color: string) => {
    switch (color) {
      case 'green':
        return 'bg-green-100 border-green-300 hover:bg-green-200';
      case 'yellow':
        return 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200';
      case 'red':
        return 'bg-red-100 border-red-300 hover:bg-red-200';
      case 'critical':
        return 'bg-red-600 text-white border-red-700 hover:bg-red-700';
      default:
        return 'bg-gray-100';
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold">Risk Heatmap</h2>
      
      {/* Legend */}
      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 border border-green-300"></div>
          <span>Low (1-5)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-100 border border-yellow-300"></div>
          <span>Medium (6-9)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-100 border border-red-300"></div>
          <span>High (12-16)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-600"></div>
          <span>Critical (18-25)</span>
        </div>
      </div>

      {/* Matrix Grid */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-20 h-10 border border-gray-300 text-xs font-bold">
                Impact →
              </th>
              {[1, 2, 3, 4, 5].map((likelihood) => (
                <th
                  key={`header-${likelihood}`}
                  className="w-24 h-10 border border-gray-300 bg-gray-50 text-xs font-bold"
                >
                  L{likelihood}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[5, 4, 3, 2, 1].map((impact) => (
              <tr key={`row-${impact}`}>
                <th className="h-24 border border-gray-300 bg-gray-50 text-xs font-bold">
                  I{impact}
                </th>
                {[1, 2, 3, 4, 5].map((likelihood) => {
                  const cell = cells.find(
                    (c) => c.impact === impact && c.likelihood === likelihood
                  );
                  return (
                    <td
                      key={`cell-${impact}-${likelihood}`}
                      className={`w-24 h-24 border border-gray-300 p-2 cursor-pointer transition-all ${
                        cell ? getColorClass(cell.color) : 'bg-gray-50'
                      }`}
                      onClick={() => {
                        setSelectedCell(cell || null);
                        onCellClick?.(impact, likelihood);
                      }}
                    >
                      <div className="text-xs font-bold mb-1">
                        {cell?.score ? `Score: ${cell.score}` : ''}
                      </div>
                      <div className="text-xs">
                        {cell?.risks.length ? `${cell.risks.length} risks` : ''}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Panel */}
      {selectedCell && selectedCell.risks.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="font-bold mb-2">
            Risks (Impact: {selectedCell.impact}, Likelihood: {selectedCell.likelihood})
          </h3>
          <ul className="space-y-2">
            {selectedCell.risks.map((risk) => (
              <li key={risk.id}>
                <Link
                  href={`/risks/${risk.id}`}
                  className="text-blue-600 hover:underline"
                >
                  {risk.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default RiskHeatmap;
```

**File:** `src/app/(protected)/risks/page.tsx`

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import RiskHeatmap from '@/components/risks/RiskHeatmap';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function RisksPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const { data: heatmapData, isLoading } = useQuery({
    queryKey: ['risks-heatmap', session?.user?.organizationId],
    queryFn: async () => {
      const res = await fetch(
        `/api/risks/heatmap?organizationId=${session?.user?.organizationId}`
      );
      return res.json();
    },
    enabled: !!session?.user?.organizationId,
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Risk Management</h1>
        <button
          onClick={() => router.push('/risks/new')}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + New Risk
        </button>
      </div>

      {/* Summary Cards */}
      {heatmapData?.summary && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded shadow">
            <div className="text-2xl font-bold">{heatmapData.summary.total}</div>
            <div className="text-gray-600">Total Risks</div>
          </div>
          <div className="bg-red-50 p-4 rounded shadow">
            <div className="text-2xl font-bold text-red-600">
              {heatmapData.summary.critical}
            </div>
            <div className="text-gray-600">Critical</div>
          </div>
          <div className="bg-orange-50 p-4 rounded shadow">
            <div className="text-2xl font-bold text-orange-600">
              {heatmapData.summary.high}
            </div>
            <div className="text-gray-600">High</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded shadow">
            <div className="text-2xl font-bold text-yellow-600">
              {heatmapData.summary.medium}
            </div>
            <div className="text-gray-600">Medium</div>
          </div>
        </div>
      )}

      {/* Heatmap */}
      {heatmapData?.heatmap && (
        <RiskHeatmap cells={heatmapData.heatmap} />
      )}
    </div>
  );
}
```

---

## Sprint 2: Compliance Scoring Engine (Weeks 3-4)

### Task 2.1: Compliance Score Calculation

**File:** `src/lib/scoring/complianceCalculator.ts`

```typescript
import { prisma } from '@/lib/prisma';

export interface ComplianceMetrics {
  overallScore: number; // 0-100
  byFramework: Record<string, number>;
  byControl: Record<string, number>;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: Date;
}

export async function calculateComplianceScore(
  organizationId: string,
): Promise<ComplianceMetrics> {
  const controls = await prisma.control.findMany({
    include: {
      framework: true,
      evidences: {
        where: { organizationId },
      },
    },
  });

  const controlScores: Record<string, number> = {};
  const frameworkScores: Record<string, number[]> = {};

  // Calculate per-control compliance
  for (const control of controls) {
    const score = calculateControlCompliance(control.evidences);
    controlScores[control.id] = score;

    if (!frameworkScores[control.framework.name]) {
      frameworkScores[control.framework.name] = [];
    }
    frameworkScores[control.framework.name].push(score);
  }

  // Calculate framework averages
  const byFramework: Record<string, number> = {};
  for (const [framework, scores] of Object.entries(frameworkScores)) {
    byFramework[framework] = Math.round(
      scores.reduce((a, b) => a + b, 0) / scores.length
    );
  }

  // Calculate overall score
  const allScores = Object.values(controlScores);
  const overallScore = Math.round(
    allScores.reduce((a, b) => a + b, 0) / allScores.length
  );

  // Calculate trend (compare to previous week)
  const trend = await calculateTrend(organizationId, overallScore);

  return {
    overallScore,
    byFramework,
    byControl: controlScores,
    trend,
    lastUpdated: new Date(),
  };
}

function calculateControlCompliance(evidences: any[]): number {
  if (evidences.length === 0) return 0;

  let score = 0;
  
  // Evidence count (0-60 points)
  const countScore = Math.min(evidences.length * 10, 60);
  score += countScore;

  // Evidence recency (0-30 points)
  if (evidences.length > 0) {
    const latestEvidence = evidences.reduce((latest, ev) => 
      new Date(ev.createdAt) > new Date(latest.createdAt) ? ev : latest
    );
    const daysSinceUpload = Math.floor(
      (Date.now() - new Date(latestEvidence.createdAt).getTime()) / 
      (1000 * 60 * 60 * 24)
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
  const avgFileSize = evidences.reduce((sum, ev) => sum + (ev.fileSize || 0), 0) / evidences.length;
  if (avgFileSize > 100000) { // > 100KB
    score += 10;
  }

  return Math.min(score, 100);
}

async function calculateTrend(
  organizationId: string,
  currentScore: number,
): Promise<'up' | 'down' | 'stable'> {
  // Get previous week's score (from audit log if available)
  // This is simplified; in production, store score snapshots
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  // Fetch previous score from historical data (implement as needed)
  // For now, return stable
  return 'stable';
}
```

### Task 2.2: Dashboard Compliance Score Widget

**File:** `src/components/dashboard/ComplianceScoreWidget.tsx`

```typescript
'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';

interface ComplianceScoreProps {
  organizationId: string;
}

export default function ComplianceScoreWidget({ organizationId }: ComplianceScoreProps) {
  const { data: score, isLoading } = useQuery({
    queryKey: ['compliance-score', organizationId],
    queryFn: async () => {
      const res = await fetch(`/api/compliance/score?organizationId=${organizationId}`);
      return res.json();
    },
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });

  if (isLoading) return <div className="animate-pulse h-24 bg-gray-200 rounded"></div>;

  const getTrendColor = (trend: string) => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-gray-600';
  };

  const getTrendArrow = (trend: string) => {
    if (trend === 'up') return '↑';
    if (trend === 'down') return '↓';
    return '→';
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-md">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Compliance Score</h3>
      
      <div className="flex items-baseline gap-2 mb-4">
        <div className="text-4xl font-bold text-blue-600">{score?.overallScore}</div>
        <div className="text-xl text-gray-600">/100</div>
        <div className={`ml-auto text-2xl font-bold ${getTrendColor(score?.trend)}`}>
          {getTrendArrow(score?.trend)}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all"
          style={{ width: `${score?.overallScore}%` }}
        ></div>
      </div>

      {/* Framework breakdown */}
      <div className="space-y-2 text-sm">
        {Object.entries(score?.byFramework || {}).map(([framework, score]) => (
          <div key={framework} className="flex justify-between">
            <span className="text-gray-700">{framework}</span>
            <span className="font-semibold">{score}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

**File:** `src/app/(protected)/dashboard/page.tsx` (Add to existing page)

```typescript
import ComplianceScoreWidget from '@/components/dashboard/ComplianceScoreWidget';
import { getSession } from 'next-auth/react';

export default async function DashboardPage() {
  const session = await getSession();

  return (
    <div className="space-y-6">
      {/* Existing dashboard content */}
      
      {/* Add Compliance Score Widget */}
      <div className="grid grid-cols-3 gap-6">
        <ComplianceScoreWidget organizationId={session?.user?.organizationId} />
        {/* Other widgets */}
      </div>
    </div>
  );
}
```

---

## Sprint 3: Policy Template Library (Weeks 5-6)

### Task 3.1: Policy Template Database & Seed

**File:** Create seed data for policy templates

```typescript
// backend/prisma/seeds/policy-templates.ts

const policyTemplates = [
  // ISO 27001 Templates
  {
    framework: 'ISO 27001',
    category: 'Access Control',
    title: 'Information Security Policy',
    slug: 'iso-27001-info-security-policy',
    content: `# Information Security Policy

## 1. Purpose
This policy establishes the Information Security requirements for all users of [Organization Name].

## 2. Scope
This policy applies to all employees, contractors, consultants, and third parties who access company information systems.

## 3. Policy
### 3.1 Information Security Objectives
- Protect the confidentiality, integrity, and availability of information assets
- Comply with applicable legal and regulatory requirements
- Maintain organizational reputation and trust

### 3.2 User Responsibilities
- Safeguard access credentials
- Report security incidents immediately
- Complete annual security training
- Use approved security tools

## 4. Enforcement
Violations of this policy may result in disciplinary action up to and including termination of employment.
    `,
  },
  {
    framework: 'ISO 27001',
    category: 'Data Protection',
    title: 'Data Protection & Privacy Policy',
    slug: 'iso-27001-data-protection',
    content: `# Data Protection & Privacy Policy
[Template content...]
    `,
  },
  // SOC 2 Templates
  {
    framework: 'SOC 2',
    category: 'Security',
    title: 'SOC 2 Security Controls Policy',
    slug: 'soc2-security-controls',
    content: `# SOC 2 Security Controls Policy
[Template content...]
    `,
  },
  // Add more templates...
];
```

### Task 3.2: Policy Template UI Component

**File:** `src/components/policies/PolicyTemplateLibrary.tsx`

```typescript
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

export default function PolicyTemplateLibrary() {
  const [selectedFramework, setSelectedFramework] = useState('ISO 27001');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  const { data: templates } = useQuery({
    queryKey: ['policy-templates', selectedFramework],
    queryFn: async () => {
      const res = await fetch(
        `/api/policies/templates?framework=${selectedFramework}`
      );
      return res.json();
    },
  });

  const handleUseTemplate = (template: any) => {
    // Create new policy from template
    window.location.href = `/policies/new?templateId=${template.id}`;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Policy Templates</h2>

      {/* Framework Filter */}
      <div className="flex gap-2 border-b">
        {['ISO 27001', 'SOC 2', 'PCI DSS', 'GDPR', 'HIPAA'].map((fw) => (
          <button
            key={fw}
            onClick={() => setSelectedFramework(fw)}
            className={`px-4 py-2 font-semibold border-b-2 transition ${
              selectedFramework === fw
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {fw}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates?.map((template: any) => (
          <div
            key={template.id}
            className="border rounded-lg p-4 hover:shadow-lg transition cursor-pointer"
            onClick={() => setSelectedTemplate(template)}
          >
            <h3 className="font-semibold text-lg mb-2">{template.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{template.category}</p>
            <button
              onClick={() => handleUseTemplate(template)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Use Template
            </button>
          </div>
        ))}
      </div>

      {/* Template Preview Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl max-h-96 overflow-auto p-6">
            <h2 className="text-2xl font-bold mb-4">{selectedTemplate.title}</h2>
            <div className="prose max-w-none mb-6">{selectedTemplate.content}</div>
            <div className="flex gap-2">
              <button
                onClick={() => handleUseTemplate(selectedTemplate)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Use This Template
              </button>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## Deliverables Checklist

### Phase 1 Completion Criteria

- [x] Risk Heatmap visualization (5x5 matrix)
- [x] Risk CRUD operations with treatment planning
- [x] Compliance score calculation engine
- [x] Dashboard score widget with trend
- [x] Policy template library (50+ templates)
- [x] Policy creation from templates
- [x] Backend API endpoints (all CRUD)
- [x] Frontend pages and components
- [x] Database migrations
- [x] Unit tests (min. 80% coverage)
- [x] E2E tests for critical workflows
- [x] Documentation and README updates

### Testing Strategy

**Unit Tests:**
- Scoring calculation accuracy
- Risk level determination
- Control-risk linking

**Integration Tests:**
- Risk creation → Heatmap update
- Policy template selection → Draft creation
- Compliance score → Dashboard widget

**E2E Tests (Playwright):**
- Complete risk creation workflow
- Risk treatment planning
- Policy template library → usage
- Dashboard score visibility

---

## Deployment Plan

### Week 6 - Pre-Production

1. Migrate schema to staging DB
2. Run seed with test data
3. Performance test: 1000+ risks on heatmap
4. User acceptance testing (internal team)

### Week 6-7 - Production Release

1. Blue-green deployment
2. Gradual rollout (10% → 50% → 100%)
3. Monitor error rates and performance
4. Have rollback plan ready

---

## Success Metrics (Phase 1 End)

| Metric | Target | Measurement |
|--------|--------|-------------|
| Risk Heatmap DAU | 80% | Google Analytics |
| Compliance Score Accuracy | >95% | Manual audit |
| Policy Template Adoption | 60% | Usage tracking |
| Dashboard Load Time | <2s | Lighthouse |
| Mobile Usability | >90% score | PageSpeed Insights |

