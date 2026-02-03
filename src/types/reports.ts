export type ReportType = 
  | 'EXECUTIVE_SUMMARY'
  | 'COMPLIANCE_STATUS'
  | 'RISK_ASSESSMENT'
  | 'AUDIT_TRAIL';

export type ReportStatus = 'DRAFT' | 'FINALIZED' | 'ARCHIVED';

export interface ReportContent {
  type: ReportType;
  summary?: {
    compliance?: {
      overallScore: number;
      controlsTotal: number;
      controlsImplemented: number;
      frameworks: Record<string, number>;
    };
    risks?: {
      totalRisks: number;
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    policies?: {
      total: number;
      active: number;
    };
  };
  auditTrail?: Array<{
    id: string;
    action: string;
    actor: string;
    timestamp: string;
    details?: string;
  }>;
  complianceStatus?: {
    frameworks: Array<{
      name: string;
      score: number;
      controls: Array<{
        id: string;
        name: string;
        status: string;
        evidenceCount: number;
      }>;
    }>;
  };
  riskAssessment?: {
    byCategory: Record<string, {
      count: number;
      averageSeverity: number;
      risks: Array<{
        id: string;
        title: string;
        severity: string;
        status: string;
      }>;
    }>;
    topRisks: Array<{
      id: string;
      title: string;
      severity: string;
      status: string;
    }>;
  };
}

export interface Report {
  id: string;
  type: ReportType;
  title: string;
  description?: string;
  organizationId: string;
  createdById: string;
  createdByName?: string;
  content: ReportContent;
  fileUrl?: string;
  fileFormat?: string;
  status: ReportStatus;
  period?: string;
  isConfidential?: boolean;
  generatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateReportRequest {
  type: ReportType;
  period?: string;
  title?: string;
  description?: string;
  isConfidential?: boolean;
}

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  EXECUTIVE_SUMMARY: 'Executive Summary',
  COMPLIANCE_STATUS: 'Compliance Status',
  RISK_ASSESSMENT: 'Risk Assessment',
  AUDIT_TRAIL: 'Audit Trail',
};

export const REPORT_STATUS_COLORS: Record<ReportStatus, string> = {
  DRAFT: 'bg-yellow-100 text-yellow-800',
  FINALIZED: 'bg-green-100 text-green-800',
  ARCHIVED: 'bg-gray-100 text-gray-800',
};
