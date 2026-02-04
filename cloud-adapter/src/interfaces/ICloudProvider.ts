export interface DeploymentConfig {
  name: string;
  image: string;
  port: number;
  environment: Record<string, string>;
  resources: {
    cpu: string;
    memory: string;
  };
  region: string;
  tags?: Record<string, string>;
}

export interface Instance {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'pending' | 'terminated';
  publicIp?: string;
  privateIp?: string;
  instanceType: string;
  region: string;
  createdAt: Date;
  tags?: Record<string, string>;
}

export interface HealthCheck {
  status: 'healthy' | 'unhealthy' | 'unknown';
  responseTime?: number;
  lastChecked: Date;
  details?: Record<string, any>;
}

export interface Metrics {
  cpuUtilization: number;
  memoryUtilization: number;
  networkIn: number;
  networkOut: number;
  diskUsage: number;
  timestamp: Date;
}

export interface CostInfo {
  hourlyCost: number;
  monthlyEstimate: number;
  currency: string;
  breakdown: {
    compute: number;
    storage: number;
    network: number;
    other: number;
  };
}

export interface LogEntry {
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  source: string;
  metadata?: Record<string, any>;
}

export interface MigrationResult {
  success: boolean;
  sourceProvider: string;
  targetProvider: string;
  migratedInstanceId: string;
  newEndpoint?: string;
  migrationTime: number;
  errors?: string[];
}

export interface ICloudProvider {
  readonly providerName: string;
  readonly supportedRegions: string[];

  // Instance Management
  deployInstance(config: DeploymentConfig): Promise<Instance>;
  getInstance(instanceId: string): Promise<Instance | null>;
  listInstances(region?: string): Promise<Instance[]>;
  stopInstance(instanceId: string): Promise<boolean>;
  startInstance(instanceId: string): Promise<boolean>;
  terminateInstance(instanceId: string): Promise<boolean>;

  // Health and Monitoring
  checkHealth(instanceId: string): Promise<HealthCheck>;
  getMetrics(instanceId: string, startTime: Date, endTime: Date): Promise<Metrics[]>;
  getLogs(instanceId: string, startTime: Date, endTime: Date): Promise<LogEntry[]>;

  // Cost Management
  getCostEstimate(instanceId: string): Promise<CostInfo>;
  compareCosts(config: DeploymentConfig): Promise<Record<string, CostInfo>>;

  // Migration Support
  exportInstance(instanceId: string): Promise<any>;
  importInstance(data: any, targetConfig: DeploymentConfig): Promise<Instance>;
  
  // Provider-specific operations
  validateCredentials(): Promise<boolean>;
  getAvailableInstanceTypes(region: string): Promise<string[]>;
}
