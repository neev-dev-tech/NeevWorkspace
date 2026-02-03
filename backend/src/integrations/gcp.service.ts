import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface GCPConfig {
  projectId: string;
  serviceAccountJson: string; // Base64 encoded or raw JSON
}

@Injectable()
export class GCPService {
  constructor(private prisma: PrismaService) {}

  /**
   * Validate GCP credentials
   */
  async validateCredentials(config: GCPConfig): Promise<boolean> {
    try {
      // In production, make actual GCP auth call
      if (!config.projectId || !config.serviceAccountJson) {
        return false;
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Fetch GCP Cloud Audit Logs
   */
  async fetchAuditLogs(
    organizationId: string,
    config: GCPConfig,
    options?: { startTime?: Date; endTime?: Date }
  ): Promise<Record<string, any>[]> {
    try {
      // In production: const logging = new LoggingServiceV2Client();
      // const [entries] = await logging.listLogEntries({...});

      const mockLogs = [
        {
          timestamp: new Date().toISOString(),
          severity: 'INFO',
          protoPayload: {
            methodName: 'storage.buckets.create',
            resourceName: 'projects/my-project/buckets/security-audit-logs',
            request: { name: 'security-audit-logs', location: 'US' },
          },
          resource: {
            type: 'gcs_bucket',
            labels: { bucket_name: 'security-audit-logs', project_id: 'my-project' },
          },
        },
        {
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          severity: 'WARNING',
          protoPayload: {
            methodName: 'compute.instances.reset',
            resourceName: 'projects/my-project/zones/us-central1-a/instances/prod-vm-01',
            request: { instance: 'prod-vm-01' },
          },
          resource: {
            type: 'gce_instance',
            labels: { instance_id: '1234567890', zone: 'us-central1-a', project_id: 'my-project' },
          },
        },
        {
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          severity: 'INFO',
          protoPayload: {
            methodName: 'compute.firewalls.create',
            resourceName: 'projects/my-project/global/firewalls/allow-https',
            request: { name: 'allow-https', allowed: [{ IPProtocol: 'tcp', ports: ['443'] }] },
          },
          resource: {
            type: 'gce_firewall',
            labels: { project_id: 'my-project' },
          },
        },
      ];

      return mockLogs;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch GCP Audit Logs: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  /**
   * Fetch GCP Security Command Center findings
   */
  async fetchSecurityFindings(
    organizationId: string,
    config: GCPConfig
  ): Promise<Record<string, any>[]> {
    try {
      // In production: const scc = new SecurityCenterClient();
      // const [findings] = await scc.listFindings({...});

      const mockFindings = [
        {
          name: 'organizations/123456/sources/456/findings/finding-001',
          canonical_name: 'projects/my-project/sources/456/findings/finding-001',
          parent: 'organizations/123456/sources/456',
          resourceName: 'projects/my-project/buckets/public-data',
          state: 'ACTIVE',
          category: 'PUBLIC_BUCKET',
          createTime: new Date().toISOString(),
          eventTime: new Date().toISOString(),
          severity: 'HIGH',
          description: 'Bucket allows public access',
          recommendation: 'Remove public access from the bucket',
        },
        {
          name: 'organizations/123456/sources/456/findings/finding-002',
          canonical_name: 'projects/my-project/sources/456/findings/finding-002',
          parent: 'organizations/123456/sources/456',
          resourceName: 'projects/my-project/zones/us-central1-a/instances/web-server',
          state: 'ACTIVE',
          category: 'OS_VULNERABILITY',
          createTime: new Date(Date.now() - 86400000).toISOString(),
          eventTime: new Date(Date.now() - 86400000).toISOString(),
          severity: 'MEDIUM',
          description: 'Critical security update available',
          recommendation: 'Apply latest security patches',
        },
        {
          name: 'organizations/123456/sources/456/findings/finding-003',
          canonical_name: 'projects/my-project/sources/456/findings/finding-003',
          parent: 'organizations/123456/sources/456',
          resourceName: 'projects/my-project',
          state: 'ACTIVE',
          category: 'IAM_POLICY',
          createTime: new Date(Date.now() - 172800000).toISOString(),
          eventTime: new Date(Date.now() - 172800000).toISOString(),
          severity: 'CRITICAL',
          description: 'Service account has excessive permissions',
          recommendation: 'Apply principle of least privilege',
        },
      ];

      return mockFindings;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch GCP Security findings: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  /**
   * Fetch GCP Cloud Armor policies
   */
  async fetchCloudArmorPolicies(
    organizationId: string,
    config: GCPConfig
  ): Promise<Record<string, any>[]> {
    try {
      // In production: const compute = new google.compute_v1.SecurityPoliciesClient();
      // const policies = await compute.listSecurityPolicies();

      const mockPolicies = [
        {
          name: 'prod-waf-policy',
          description: 'Production WAF policy',
          rules: [
            { priority: 1000, description: 'Block SQL injection', action: 'deny(403)', match: { versionedExpr: 'SQLi_v33_1' } },
            { priority: 2000, description: 'Block XSS', action: 'deny(403)', match: { versionedExpr: 'XSS_v33_1' } },
            { priority: 65535, description: 'Default rule', action: 'allow' },
          ],
          creationTimestamp: new Date().toISOString(),
        },
        {
          name: 'dev-waf-policy',
          description: 'Development WAF policy',
          rules: [
            { priority: 1000, description: 'Logging only', action: 'allow', match: { versionedExpr: 'SQLi_v33_1' } },
            { priority: 65535, description: 'Default rule', action: 'allow' },
          ],
          creationTimestamp: new Date(Date.now() - 2592000000).toISOString(),
        },
      ];

      return mockPolicies;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch Cloud Armor policies: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  /**
   * Map GCP findings to GRC controls
   */
  mapFindingsToControls(
    findings: Record<string, any>[]
  ): Array<{ controlId: string; evidence: string; severity: string }> {
    const mappings: Array<{ controlId: string; evidence: string; severity: string }> = [];

    findings.forEach((finding: any) => {
      const category = finding.category || finding.methodName;

      if (category?.includes('PUBLIC') || category?.includes('public')) {
        mappings.push({
          controlId: 'A.13.1.1',
          evidence: JSON.stringify(finding),
          severity: finding.severity === 'CRITICAL' ? 'critical' : 'warning',
        });
      }

      if (category?.includes('VULNERABILITY') || category?.includes('OS_VULNERABILITY')) {
        mappings.push({
          controlId: 'A.12.6.1',
          evidence: JSON.stringify(finding),
          severity: finding.severity === 'CRITICAL' ? 'critical' : 'warning',
        });
      }

      if (category?.includes('IAM') || category?.includes('compute.firewalls')) {
        mappings.push({
          controlId: 'A.9.2.1',
          evidence: JSON.stringify(finding),
          severity: finding.severity === 'CRITICAL' ? 'critical' : 'info',
        });
      }

      if (category?.includes('audit') || category?.includes('logging') || category?.includes('Audit')) {
        mappings.push({
          controlId: 'A.12.4.1',
          evidence: JSON.stringify(finding),
          severity: 'info',
        });
      }

      if (category?.includes('storage') || category?.includes('bucket')) {
        mappings.push({
          controlId: 'A.10.1.1',
          evidence: JSON.stringify(finding),
          severity: finding.severity === 'HIGH' ? 'warning' : 'info',
        });
      }
    });

    return mappings;
  }
}
