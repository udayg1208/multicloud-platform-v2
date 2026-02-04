import { ICloudProvider, DeploymentConfig, Instance, HealthCheck, Metrics, CostInfo, LogEntry, MigrationResult } from '../interfaces/ICloudProvider';
import { EC2Client, RunInstancesCommand, DescribeInstancesCommand, StartInstancesCommand, StopInstancesCommand, TerminateInstancesCommand } from '@aws-sdk/client-ec2';
import { CloudWatchClient, GetMetricStatisticsCommand, GetLogEventsCommand } from '@aws-sdk/client-cloudwatch';
import { logger } from '../utils/logger';

export class AWSAdapter implements ICloudProvider {
  readonly providerName = 'aws';
  readonly supportedRegions = [
    'us-east-1', 'us-west-2', 'us-west-1', 'eu-west-1', 'eu-west-2',
    'eu-central-1', 'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1'
  ];

  private ec2Client: EC2Client;
  private cloudWatchClient: CloudWatchClient;

  constructor(region: string = 'us-east-1') {
    this.ec2Client = new EC2Client({ region });
    this.cloudWatchClient = new CloudWatchClient({ region });
  }

  async deployInstance(config: DeploymentConfig): Promise<Instance> {
    try {
      logger.info(`Deploying AWS instance: ${config.name}`);
      
      const command = new RunInstancesCommand({
        ImageId: 'ami-0c02fb55956c7d316', // Amazon Linux 2 AMI
        InstanceType: this.mapToAWSInstanceType(config.resources.cpu, config.resources.memory),
        MinCount: 1,
        MaxCount: 1,
        TagSpecifications: [
          {
            ResourceType: 'instance',
            Tags: [
              { Key: 'Name', Value: config.name },
              ...Object.entries(config.tags || {}).map(([key, value]) => ({ Key: key, Value: value }))
            ]
          }
        ],
        UserData: Buffer.from(this.generateUserData(config)).toString('base64')
      });

      const response = await this.ec2Client.send(command);
      const instance = response.Instances?.[0];
      
      if (!instance) {
        throw new Error('Failed to create AWS instance');
      }

      return this.mapAWSInstanceToInstance(instance);
    } catch (error) {
      logger.error('Error deploying AWS instance:', error);
      throw error;
    }
  }

  async getInstance(instanceId: string): Promise<Instance | null> {
    try {
      const command = new DescribeInstancesCommand({
        InstanceIds: [instanceId]
      });

      const response = await this.ec2Client.send(command);
      const instance = response.Reservations?.[0]?.Instances?.[0];
      
      return instance ? this.mapAWSInstanceToInstance(instance) : null;
    } catch (error) {
      logger.error(`Error getting AWS instance ${instanceId}:`, error);
      return null;
    }
  }

  async listInstances(region?: string): Promise<Instance[]> {
    try {
      const command = new DescribeInstancesCommand({});
      const response = await this.ec2Client.send(command);
      
      const instances: Instance[] = [];
      for (const reservation of response.Reservations || []) {
        for (const instance of reservation.Instances || []) {
          if (instance.InstanceId) {
            instances.push(this.mapAWSInstanceToInstance(instance));
          }
        }
      }
      
      return instances;
    } catch (error) {
      logger.error('Error listing AWS instances:', error);
      return [];
    }
  }

  async stopInstance(instanceId: string): Promise<boolean> {
    try {
      const command = new StopInstancesCommand({
        InstanceIds: [instanceId]
      });

      await this.ec2Client.send(command);
      logger.info(`Stopped AWS instance: ${instanceId}`);
      return true;
    } catch (error) {
      logger.error(`Error stopping AWS instance ${instanceId}:`, error);
      return false;
    }
  }

  async startInstance(instanceId: string): Promise<boolean> {
    try {
      const command = new StartInstancesCommand({
        InstanceIds: [instanceId]
      });

      await this.ec2Client.send(command);
      logger.info(`Started AWS instance: ${instanceId}`);
      return true;
    } catch (error) {
      logger.error(`Error starting AWS instance ${instanceId}:`, error);
      return false;
    }
  }

  async terminateInstance(instanceId: string): Promise<boolean> {
    try {
      const command = new TerminateInstancesCommand({
        InstanceIds: [instanceId]
      });

      await this.ec2Client.send(command);
      logger.info(`Terminated AWS instance: ${instanceId}`);
      return true;
    } catch (error) {
      logger.error(`Error terminating AWS instance ${instanceId}:`, error);
      return false;
    }
  }

  async checkHealth(instanceId: string): Promise<HealthCheck> {
    try {
      // Mock health check - in real implementation, would check instance status
      const instance = await this.getInstance(instanceId);
      
      return {
        status: instance?.status === 'running' ? 'healthy' : 'unhealthy',
        responseTime: Math.random() * 100,
        lastChecked: new Date(),
        details: {
          instanceState: instance?.status,
          provider: 'aws'
        }
      };
    } catch (error) {
      logger.error(`Error checking health for AWS instance ${instanceId}:`, error);
      return {
        status: 'unknown',
        lastChecked: new Date(),
        details: { error: error.message }
      };
    }
  }

  async getMetrics(instanceId: string, startTime: Date, endTime: Date): Promise<Metrics[]> {
    try {
      // Mock metrics - in real implementation, would fetch from CloudWatch
      const metrics: Metrics[] = [];
      const interval = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60); // hours
      
      for (let i = 0; i < interval; i++) {
        metrics.push({
          cpuUtilization: Math.random() * 100,
          memoryUtilization: Math.random() * 100,
          networkIn: Math.random() * 1000000,
          networkOut: Math.random() * 1000000,
          diskUsage: Math.random() * 100,
          timestamp: new Date(startTime.getTime() + i * 60 * 60 * 1000)
        });
      }
      
      return metrics;
    } catch (error) {
      logger.error(`Error getting metrics for AWS instance ${instanceId}:`, error);
      return [];
    }
  }

  async getLogs(instanceId: string, startTime: Date, endTime: Date): Promise<LogEntry[]> {
    try {
      // Mock logs - in real implementation, would fetch from CloudWatch Logs
      const logs: LogEntry[] = [];
      const logLevels: Array<'INFO' | 'WARN' | 'ERROR' | 'DEBUG'> = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
      
      for (let i = 0; i < 50; i++) {
        logs.push({
          timestamp: new Date(startTime.getTime() + Math.random() * (endTime.getTime() - startTime.getTime())),
          level: logLevels[Math.floor(Math.random() * logLevels.length)],
          message: `AWS instance log entry ${i}`,
          source: `aws-instance-${instanceId}`,
          metadata: {
            instanceId,
            region: 'us-east-1'
          }
        });
      }
      
      return logs;
    } catch (error) {
      logger.error(`Error getting logs for AWS instance ${instanceId}:`, error);
      return [];
    }
  }

  async getCostEstimate(instanceId: string): Promise<CostInfo> {
    try {
      const instance = await this.getInstance(instanceId);
      if (!instance) {
        throw new Error('Instance not found');
      }

      // Mock cost calculation based on instance type
      const hourlyRates: Record<string, number> = {
        't2.micro': 0.0116,
        't2.small': 0.023,
        't2.medium': 0.046,
        't3.micro': 0.0104,
        't3.small': 0.0208,
        't3.medium': 0.0416
      };

      const hourlyRate = hourlyRates[instance.instanceType] || 0.05;
      
      return {
        hourlyCost: hourlyRate,
        monthlyEstimate: hourlyRate * 24 * 30,
        currency: 'USD',
        breakdown: {
          compute: hourlyRate * 0.8,
          storage: hourlyRate * 0.1,
          network: hourlyRate * 0.05,
          other: hourlyRate * 0.05
        }
      };
    } catch (error) {
      logger.error(`Error getting cost estimate for AWS instance ${instanceId}:`, error);
      throw error;
    }
  }

  async compareCosts(config: DeploymentConfig): Promise<Record<string, CostInfo>> {
    const instanceTypes = ['t2.micro', 't2.small', 't2.medium', 't3.micro', 't3.small', 't3.medium'];
    const result: Record<string, CostInfo> = {};

    for (const instanceType of instanceTypes) {
      const hourlyRate = {
        't2.micro': 0.0116,
        't2.small': 0.023,
        't2.medium': 0.046,
        't3.micro': 0.0104,
        't3.small': 0.0208,
        't3.medium': 0.0416
      }[instanceType] || 0.05;

      result[instanceType] = {
        hourlyCost: hourlyRate,
        monthlyEstimate: hourlyRate * 24 * 30,
        currency: 'USD',
        breakdown: {
          compute: hourlyRate * 0.8,
          storage: hourlyRate * 0.1,
          network: hourlyRate * 0.05,
          other: hourlyRate * 0.05
        }
      };
    }

    return result;
  }

  async exportInstance(instanceId: string): Promise<any> {
    try {
      const instance = await this.getInstance(instanceId);
      if (!instance) {
        throw new Error('Instance not found');
      }

      return {
        provider: 'aws',
        instanceData: instance,
        snapshot: {
          timestamp: new Date(),
          configuration: {
            instanceType: instance.instanceType,
            region: instance.region,
            tags: instance.tags
          }
        }
      };
    } catch (error) {
      logger.error(`Error exporting AWS instance ${instanceId}:`, error);
      throw error;
    }
  }

  async importInstance(data: any, targetConfig: DeploymentConfig): Promise<Instance> {
    try {
      logger.info('Importing instance to AWS');
      return this.deployInstance(targetConfig);
    } catch (error) {
      logger.error('Error importing instance to AWS:', error);
      throw error;
    }
  }

  async validateCredentials(): Promise<boolean> {
    try {
      await this.ec2Client.send(new DescribeInstancesCommand({}));
      return true;
    } catch (error) {
      logger.error('AWS credentials validation failed:', error);
      return false;
    }
  }

  async getAvailableInstanceTypes(region: string): Promise<string[]> {
    return [
      't2.nano', 't2.micro', 't2.small', 't2.medium', 't2.large',
      't3.nano', 't3.micro', 't3.small', 't3.medium', 't3.large',
      'm5.large', 'm5.xlarge', 'm5.2xlarge', 'm5.4xlarge',
      'c5.large', 'c5.xlarge', 'c5.2xlarge', 'c5.4xlarge'
    ];
  }

  private mapAWSInstanceToInstance(instance: any): Instance {
    const tags: Record<string, string> = {};
    instance.Tags?.forEach((tag: any) => {
      tags[tag.Key] = tag.Value;
    });

    return {
      id: instance.InstanceId || '',
      name: tags.Name || instance.InstanceId || '',
      status: this.mapAWSStatus(instance.State?.Name || ''),
      publicIp: instance.PublicIpAddress,
      privateIp: instance.PrivateIpAddress,
      instanceType: instance.InstanceType || '',
      region: instance.Placement?.AvailabilityZone?.slice(0, -1) || '',
      createdAt: instance.LaunchTime || new Date(),
      tags
    };
  }

  private mapAWSStatus(awsStatus: string): Instance['status'] {
    const statusMap: Record<string, Instance['status']> = {
      'pending': 'pending',
      'running': 'running',
      'shutting-down': 'stopped',
      'terminated': 'terminated',
      'stopping': 'stopped',
      'stopped': 'stopped'
    };
    return statusMap[awsStatus] || 'unknown';
  }

  private mapToAWSInstanceType(cpu: string, memory: string): string {
    // Simple mapping - in real implementation would be more sophisticated
    if (cpu === '1' && memory === '1Gi') return 't2.micro';
    if (cpu === '1' && memory === '2Gi') return 't2.small';
    if (cpu === '2' && memory === '4Gi') return 't2.medium';
    return 't2.micro';
  }

  private generateUserData(config: DeploymentConfig): string {
    return `#!/bin/bash
# Update system
yum update -y

# Install Docker
yum install -y docker
service docker start
usermod -a -G docker ec2-user

# Pull and run the application
docker pull ${config.image}
docker run -d -p ${config.port}:${config.port} --name ${config.name} ${config.image}

# Setup environment variables
${Object.entries(config.environment).map(([key, value]) => 
  `export ${key}="${value}"`
).join('\n')}`;
  }
}
