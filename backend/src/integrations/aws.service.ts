import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface AWSConfig {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
}

interface CloudTrailEvent {
  eventId: string;
  eventTime: string;
  eventName: string;
  eventSource: string;
  sourceIPAddress: string;
  userAgent: string;
  requestParameters?: Record<string, unknown>;
  responseElements?: Record<string, unknown>;
  errorCode?: string;
  errorMessage?: string;
}

@Injectable()
export class AWSService {
  constructor(private prisma: PrismaService) {}

  /**
   * Validate AWS credentials
   */
  async validateCredentials(config: AWSConfig): Promise<boolean> {
    try {
      // In production, make actual AWS STS call to validate credentials
      // For now, just validate format
      if (!config.accessKeyId || !config.secretAccessKey || !config.region) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Fetch CloudTrail logs from AWS
   * In production, use AWS SDK v3 CloudTrailClient
   */
  async fetchCloudTrailLogs(
    _organizationId: string,
    _config: AWSConfig,
    _options?: { startTime?: Date; endTime?: Date }
  ): Promise<CloudTrailEvent[]> {
    try {
      // Simulate CloudTrail log fetching
      // In production: const cloudtrail = new CloudTrailClient({ region: config.region, credentials });
      // const response = await cloudtrail.send(new LookupEventsCommand({...}));

      const mockLogs: CloudTrailEvent[] = [
        {
          eventId: 'evt-001',
          eventTime: new Date().toISOString(),
          eventName: 'CreateSecurityGroup',
          eventSource: 'ec2.amazonaws.com',
          sourceIPAddress: '10.0.0.1',
          userAgent: 'aws-cli/2.0.0',
          requestParameters: { groupDescription: 'Web tier', vpcId: 'vpc-123' },
        },
        {
          eventId: 'evt-002',
          eventTime: new Date(Date.now() - 3600000).toISOString(),
          eventName: 'PutBucketEncryption',
          eventSource: 's3.amazonaws.com',
          sourceIPAddress: '192.168.1.1',
          userAgent: 'aws-cli/2.0.0',
          requestParameters: { bucketName: 'my-data-bucket' },
        },
        {
          eventId: 'evt-003',
          eventTime: new Date(Date.now() - 7200000).toISOString(),
          eventName: 'AuthorizeSecurityGroupIngress',
          eventSource: 'ec2.amazonaws.com',
          sourceIPAddress: '10.0.0.1',
          userAgent: 'aws-console',
          requestParameters: { groupId: 'sg-123', cidrIp: '0.0.0.0/0', fromPort: 443, toPort: 443 },
        },
      ];

      return mockLogs;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch CloudTrail logs: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Fetch AWS Config snapshots
   */
  async fetchConfigSnapshots(
    _organizationId: string,
    _config: AWSConfig
  ): Promise<Record<string, unknown>[]> {
    try {
      // In production: const configClient = new ConfigServiceClient({ region: config.region });
      // const response = await configClient.send(new DescribeConfigurationItemsCommand({...}));

      const mockSnapshots = [
        {
          configurationItemType: 'AWS::EC2::SecurityGroup',
          resourceId: 'sg-123',
          resourceName: 'default',
          configuration: {
            groupId: 'sg-123',
            groupName: 'default',
            vpcId: 'vpc-123',
            ipPermissions: [
              { ipProtocol: 'tcp', fromPort: 443, toPort: 443, ipRanges: [{ cidrIp: '0.0.0.0/0' }] },
            ],
          },
          complianceType: 'COMPLIANT',
        },
        {
          configurationItemType: 'AWS::S3::Bucket',
          resourceId: 'my-data-bucket',
          resourceName: 'my-data-bucket',
          configuration: {
            bucketName: 'my-data-bucket',
            versioningStatus: 'Enabled',
            serverSideEncryptionConfiguration: {
              Rules: [{ ApplyServerSideEncryptionByDefault: { SSEAlgorithm: 'AES256' } }],
            },
            publicAccessBlockConfiguration: { BlockPublicAcls: true },
          },
          complianceType: 'COMPLIANT',
        },
      ];

      return mockSnapshots;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch Config snapshots: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Fetch Security Hub findings
   */
  async fetchSecurityHubFindings(
    _organizationId: string,
    _config: AWSConfig
  ): Promise<Record<string, unknown>[]> {
    try {
      // In production: const securityHub = new SecurityHubClient({ region: config.region });
      // const response = await securityHub.send(new GetFindingsCommand({...}));

      const mockFindings = [
        {
          Id: 'finding-001',
          Title: 'IAM root account access key present',
          Severity: { Label: 'CRITICAL' },
          Type: 'Software and Configuration Checks/AWS Security Best Practices',
          Status: 'NEW',
          RecordState: 'ACTIVE',
          FirstObservedAt: new Date().toISOString(),
          LastObservedAt: new Date().toISOString(),
        },
        {
          Id: 'finding-002',
          Title: 'EC2 instance has public IP and open SSH access',
          Severity: { Label: 'HIGH' },
          Type: 'Software and Configuration Checks/AWS Security Best Practices',
          Status: 'NEW',
          RecordState: 'ACTIVE',
        },
      ];

      return mockFindings;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch Security Hub findings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Map AWS findings to GRC controls
   */
  mapFindingsToControls(
    findings: Array<CloudTrailEvent | Record<string, unknown>>
  ): Array<{ controlId: string; evidence: string; severity: string }> {
    const mappings: Array<{ controlId: string; evidence: string; severity: string }> = [];

    findings.forEach((finding) => {
      // Handle CloudTrail events
      const eventName = (finding as Record<string, unknown>).eventName as string | undefined;
      const title = (finding as Record<string, unknown>).Title as string | undefined;
      const severity = (finding as Record<string, unknown>).Severity as Record<string, unknown> | undefined;

      // Map specific AWS events/findings to ISO 27001 controls
      if (eventName === 'PutBucketEncryption' || title?.includes('encryption')) {
        mappings.push({
          controlId: 'A.10.1.1', // Cryptography
          evidence: JSON.stringify(finding),
          severity: 'info',
        });
      }

      if (eventName === 'AuthorizeSecurityGroupIngress' || title?.includes('open SSH')) {
        mappings.push({
          controlId: 'A.13.1.1', // Network access control
          evidence: JSON.stringify(finding),
          severity: (severity?.Label as string) === 'CRITICAL' ? 'critical' : 'warning',
        });
      }

      if (eventName === 'CreateSecurityGroup') {
        mappings.push({
          controlId: 'A.13.1.3', // Segregation of networks
          evidence: JSON.stringify(finding),
          severity: 'info',
        });
      }

      if (title?.includes('root account')) {
        mappings.push({
          controlId: 'A.9.2.1', // User access management
          evidence: JSON.stringify(finding),
          severity: 'critical',
        });
      }
    });

    return mappings;
  }
}
