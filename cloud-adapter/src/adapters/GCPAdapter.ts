import { ICloudProvider, DeploymentConfig, Instance, HealthCheck, Metrics, CostInfo, LogEntry, MigrationResult } from '../interfaces/ICloudProvider';
import { ComputeClient } from '@google-cloud/compute';
import { MonitoringClient } from '@google-cloud/monitoring';
import { logger } from '../utils/logger';

export class GCPAdapter implements ICloudProvider {
  readonly providerName = 'gcp';
  readonly supportedRegions = [
    'us-central1', 'us-east1', 'us-west1', 'us-west2',
    'europe-west1', 'europe-west2', 'europe-west3',
    'asia-east1', 'asia-southeast1', 'asia-northeast1'
  ];

  private computeClient: ComputeClient;
  private monitoringClient: MonitoringClient;
  private projectId: string;

  constructor(projectId: string) {
    this.projectId = projectId;
    this.computeClient = new ComputeClient({ projectId });
    this.monitoringClient = new MonitoringClient({ projectId });
  }

  async deployInstance(config: DeploymentConfig): Promise<Instance> {
    try {
      logger.info(`Deploying GCP VM: ${config.name}`);
      
      const zone = this.regionToZone(config.region);
      const vmName = this.sanitizeVmName(config.name);

      const vmConfig = {
        name: vmName,
        machineType: `zones/${zone}/machineTypes/${this.mapToGCPMachineType(config.resources.cpu, config.resources.memory)}`,
        disks: [{
          boot: true,
          autoDelete: true,
          initializeParams: {
            sourceImage: 'projects/ubuntu-os-cloud/global/images/ubuntu-2004-focal-v20230801',
            diskSizeGb: '20'
          }
        }],
        networkInterfaces: [{
          network: 'global/networks/default',
          accessConfigs: [{
            type: 'ONE_TO_ONE_NAT',
            name: 'External NAT'
          }]
        }],
        metadata: {
          items: [{
            key: 'startup-script',
            value: this.generateStartupScript(config)
          }]
        },
        tags: {
          items: Object.keys(config.tags || {})
        },
        labels: config.tags || {}
      };

      // Mock implementation - in real scenario would create VM
      const mockInstance: Instance = {
        id: `projects/${this.projectId}/zones/${zone}/instances/${vmName}`,
        name: config.name,
        status: 'running',
        publicIp: '34.123.45.67', // Mock IP
        privateIp: '10.128.0.2', // Mock private IP
        instanceType: this.mapToGCPMachineType(config.resources.cpu, config.resources.memory),
        region: config.region,
        createdAt: new Date(),
        tags: config.tags
      };

      return mockInstance;
    } catch (error) {
      logger.error('Error deploying GCP VM:', error);
      throw error;
    }
  }

  async getInstance(instanceId: string): Promise<Instance | null> {
    try {
      // Extract zone and VM name from instance ID
      const parts = instanceId.split('/');
      const zone = parts[parts.length - 3];
      const vmName = parts[parts.length - 1];

      // Mock implementation - in real scenario would call GCP API
      const mockInstance: Instance = {
        id: instanceId,
        name: vmName,
        status: 'running',
        publicIp: '34.123.45.67',
        privateIp: '10.128.0.2',
        instanceType: 'e2-micro',
        region: zone.slice(0, -2), // Remove zone suffix
        createdAt: new Date(),
        tags: { Environment: 'Production' }
      };

      return mockInstance;
    } catch (error) {
      logger.error(`Error getting GCP VM ${instanceId}:`, error);
      return null;
    }
  }

  async listInstances(region?: string): Promise<Instance[]> {
    try {
      // Mock implementation - in real scenario would list all VMs
      const mockInstances: Instance[] = [
        {
          id: 'projects/mock-project/zones/us-central1-a/instances/web-server-1',
          name: 'web-server-1',
          status: 'running',
          publicIp: '34.123.45.67',
          privateIp: '10.128.0.2',
          instanceType: 'e2-micro',
          region: 'us-central1',
          createdAt: new Date(),
          tags: { Environment: 'Production' }
        },
        {
          id: 'projects/mock-project/zones/us-central1-b/instances/database-1',
          name: 'database-1',
          status: 'running',
          publicIp: '34.123.45.68',
          privateIp: '10.128.0.3',
          instanceType: 'e2-small',
          region: 'us-central1',
          createdAt: new Date(),
          tags: { Environment: 'Production' }
        }
      ];

      return region ? mockInstances.filter(instance => instance.region === region) : mockInstances;
    } catch (error) {
      logger.error('Error listing GCP VMs:', error);
      return [];
    }
  }

  async stopInstance(instanceId: string): Promise<boolean> {
    try {
      logger.info(`Stopping GCP VM: ${instanceId}`);
      // Mock implementation - in real scenario would call GCP API
      return true;
    } catch (error) {
      logger.error(`Error stopping GCP VM ${instanceId}:`, error);
      return false;
    }
  }

  async startInstance(instanceId: string): Promise<boolean> {
    try {
      logger.info(`Starting GCP VM: ${instanceId}`);
      // Mock implementation - in real scenario would call GCP API
      return true;
    } catch (error) {
      logger.error(`Error starting GCP VM ${instanceId}:`, error);
      return false;
    }
  }

  async terminateInstance(instanceId: string): Promise<boolean> {
    try {
      logger.info(`Terminating GCP VM: ${instanceId}`);
      // Mock implementation - in real scenario would call GCP API
      return true;
    } catch (error) {
      logger.error(`Error terminating GCP VM ${instanceId}:`, error);
      return false;
    }
  }

  async checkHealth(instanceId: string): Promise<HealthCheck> {
    try {
      const instance = await this.getInstance(instanceId);
      
      return {
        status: instance?.status === 'running' ? 'healthy' : 'unhealthy',
        responseTime: Math.random() * 120,
        lastChecked: new Date(),
        details: {
          instanceState: instance?.status,
          provider: 'gcp',
          projectId: this.projectId
        }
      };
    } catch (error) {
      logger.error(`Error checking health for GCP VM ${instanceId}:`, error);
      return {
        status: 'unknown',
        lastChecked: new Date(),
        details: { error: (error as Error).message }
      };
    }
  }

  async getMetrics(instanceId: string, startTime: Date, endTime: Date): Promise<Metrics[]> {
    try {
      // Mock metrics - in real implementation would fetch from Cloud Monitoring
      const metrics: Metrics[] = [];
      const interval = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
      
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
      logger.error(`Error getting metrics for GCP VM ${instanceId}:`, error);
      return [];
    }
  }

  async getLogs(instanceId: string, startTime: Date, endTime: Date): Promise<LogEntry[]> {
    try {
      // Mock logs - in real implementation would fetch from Cloud Logging
      const logs: LogEntry[] = [];
      const logLevels: Array<'INFO' | 'WARN' | 'ERROR' | 'DEBUG'> = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
      
      for (let i = 0; i < 50; i++) {
        logs.push({
          timestamp: new Date(startTime.getTime() + Math.random() * (endTime.getTime() - startTime.getTime())),
          level: logLevels[Math.floor(Math.random() * logLevels.length)],
          message: `GCP VM log entry ${i}`,
          source: `gcp-vm-${instanceId}`,
          metadata: {
            instanceId,
            projectId: this.projectId,
            zone: this.extractZoneFromInstanceId(instanceId)
          }
        });
      }
      
      return logs;
    } catch (error) {
      logger.error(`Error getting logs for GCP VM ${instanceId}:`, error);
      return [];
    }
  }

  async getCostEstimate(instanceId: string): Promise<CostInfo> {
    try {
      const instance = await this.getInstance(instanceId);
      if (!instance) {
        throw new Error('VM not found');
      }

      // Mock cost calculation based on machine type
      const hourlyRates: Record<string, number> = {
        'e2-micro': 0.0048,
        'e2-small': 0.0105,
        'e2-medium': 0.0210,
        'e2-standard-2': 0.0419,
        'e2-standard-4': 0.0838,
        'e2-standard-8': 0.1676
      };

      const hourlyRate = hourlyRates[instance.instanceType] || 0.01;
      
      return {
        hourlyCost: hourlyRate,
        monthlyEstimate: hourlyRate * 24 * 30,
        currency: 'USD',
        breakdown: {
          compute: hourlyRate * 0.85,
          storage: hourlyRate * 0.08,
          network: hourlyRate * 0.05,
          other: hourlyRate * 0.02
        }
      };
    } catch (error) {
      logger.error(`Error getting cost estimate for GCP VM ${instanceId}:`, error);
      throw error;
    }
  }

  async compareCosts(config: DeploymentConfig): Promise<Record<string, CostInfo>> {
    const machineTypes = ['e2-micro', 'e2-small', 'e2-medium', 'e2-standard-2', 'e2-standard-4', 'e2-standard-8'];
    const result: Record<string, CostInfo> = {};

    for (const machineType of machineTypes) {
      const hourlyRate = {
        'e2-micro': 0.0048,
        'e2-small': 0.0105,
        'e2-medium': 0.0210,
        'e2-standard-2': 0.0419,
        'e2-standard-4': 0.0838,
        'e2-standard-8': 0.1676
      }[machineType] || 0.01;

      result[machineType] = {
        hourlyCost: hourlyRate,
        monthlyEstimate: hourlyRate * 24 * 30,
        currency: 'USD',
        breakdown: {
          compute: hourlyRate * 0.85,
          storage: hourlyRate * 0.08,
          network: hourlyRate * 0.05,
          other: hourlyRate * 0.02
        }
      };
    }

    return result;
  }

  async exportInstance(instanceId: string): Promise<any> {
    try {
      const instance = await this.getInstance(instanceId);
      if (!instance) {
        throw new Error('VM not found');
      }

      return {
        provider: 'gcp',
        instanceData: instance,
        snapshot: {
          timestamp: new Date(),
          configuration: {
            machineType: instance.instanceType,
            region: instance.region,
            projectId: this.projectId,
            tags: instance.tags
          }
        }
      };
    } catch (error) {
      logger.error(`Error exporting GCP VM ${instanceId}:`, error);
      throw error;
    }
  }

  async importInstance(data: any, targetConfig: DeploymentConfig): Promise<Instance> {
    try {
      logger.info('Importing instance to GCP');
      return this.deployInstance(targetConfig);
    } catch (error) {
      logger.error('Error importing instance to GCP:', error);
      throw error;
    }
  }

  async validateCredentials(): Promise<boolean> {
    try {
      // Mock credential validation - in real implementation would test GCP connection
      return true;
    } catch (error) {
      logger.error('GCP credentials validation failed:', error);
      return false;
    }
  }

  async getAvailableInstanceTypes(region: string): Promise<string[]> {
    return [
      'e2-micro', 'e2-small', 'e2-medium', 'e2-standard-2', 'e2-standard-4', 'e2-standard-8',
      'n1-standard-1', 'n1-standard-2', 'n1-standard-4', 'n1-standard-8',
      'n2-standard-2', 'n2-standard-4', 'n2-standard-8'
    ];
  }

  private sanitizeVmName(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 63);
  }

  private regionToZone(region: string): string {
    // Convert region to zone (use first zone in region)
    const zones: Record<string, string> = {
      'us-central1': 'us-central1-a',
      'us-east1': 'us-east1-b',
      'us-west1': 'us-west1-a',
      'us-west2': 'us-west2-a',
      'europe-west1': 'europe-west1-b',
      'europe-west2': 'europe-west2-a',
      'europe-west3': 'europe-west3-a',
      'asia-east1': 'asia-east1-a',
      'asia-southeast1': 'asia-southeast1-a',
      'asia-northeast1': 'asia-northeast1-a'
    };
    return zones[region] || 'us-central1-a';
  }

  private extractZoneFromInstanceId(instanceId: string): string {
    const parts = instanceId.split('/');
    return parts[parts.length - 3] || 'unknown';
  }

  private mapToGCPMachineType(cpu: string, memory: string): string {
    // Simple mapping - in real implementation would be more sophisticated
    if (cpu === '1' && memory === '1Gi') return 'e2-micro';
    if (cpu === '1' && memory === '2Gi') return 'e2-small';
    if (cpu === '2' && memory === '4Gi') return 'e2-medium';
    return 'e2-micro';
  }

  private generateStartupScript(config: DeploymentConfig): string {
    return `#!/bin/bash
# Update system
apt-get update -y
apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
systemctl enable docker
systemctl start docker
usermod -aG docker $(whoami)

# Pull and run the application
docker pull ${config.image}
docker run -d -p ${config.port}:${config.port} --name ${config.name} ${config.image}

# Setup environment variables
${Object.entries(config.environment).map(([key, value]) => 
  `export ${key}="${value}"`
).join('\n')}`;
  }
}
