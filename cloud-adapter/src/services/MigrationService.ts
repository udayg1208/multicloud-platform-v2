import { ICloudProvider, DeploymentConfig, MigrationResult } from '../interfaces/ICloudProvider';
import { CloudProviderFactory, SupportedProvider } from '../factory/CloudProviderFactory';
import { logger } from '../utils/logger';

export interface MigrationOptions {
  strategy: 'blue-green' | 'rolling' | 'cold';
  timeout?: number;
  rollbackOnFailure?: boolean;
  healthCheckInterval?: number;
}

export class MigrationService {
  private static readonly DEFAULT_TIMEOUT = 30 * 60 * 1000; // 30 minutes
  private static readonly DEFAULT_HEALTH_CHECK_INTERVAL = 30 * 1000; // 30 seconds

  static async switchProvider(
    sourceProvider: SupportedProvider,
    targetProvider: SupportedProvider,
    applicationId: string,
    options: MigrationOptions = { strategy: 'blue-green' }
  ): Promise<MigrationResult> {
    const startTime = Date.now();
    logger.info(`Starting migration of ${applicationId} from ${sourceProvider} to ${targetProvider}`);

    try {
      // Get provider instances
      const source = CloudProviderFactory.getProvider(sourceProvider);
      const target = CloudProviderFactory.getProvider(targetProvider);

      // Get source instance
      const sourceInstance = await source.getInstance(applicationId);
      if (!sourceInstance) {
        throw new Error(`Source instance ${applicationId} not found`);
      }

      // Export source instance configuration
      const exportData = await source.exportInstance(applicationId);
      
      // Create target configuration
      const targetConfig: DeploymentConfig = {
        name: sourceInstance.name,
        image: exportData.configuration?.image || 'nginx:latest',
        port: exportData.configuration?.port || 80,
        environment: exportData.configuration?.environment || {},
        resources: exportData.configuration?.resources || {
          cpu: '1',
          memory: '1Gi'
        },
        region: target.supportedRegions[0], // Use first supported region
        tags: {
          ...sourceInstance.tags,
          migratedFrom: sourceProvider,
          migratedAt: new Date().toISOString()
        }
      };

      let targetInstance;
      
      // Execute migration based on strategy
      switch (options.strategy) {
        case 'blue-green':
          targetInstance = await this.blueGreenMigration(
            source,
            target,
            sourceInstance,
            targetConfig,
            options
          );
          break;
        case 'rolling':
          targetInstance = await this.rollingMigration(
            source,
            target,
            sourceInstance,
            targetConfig,
            options
          );
          break;
        case 'cold':
          targetInstance = await this.coldMigration(
            source,
            target,
            sourceInstance,
            targetConfig,
            options
          );
          break;
        default:
          throw new Error(`Unsupported migration strategy: ${options.strategy}`);
      }

      const migrationTime = Date.now() - startTime;
      
      logger.info(`Successfully migrated ${applicationId} from ${sourceProvider} to ${targetProvider} in ${migrationTime}ms`);

      return {
        success: true,
        sourceProvider,
        targetProvider,
        migratedInstanceId: targetInstance.id,
        newEndpoint: targetInstance.publicIp ? `http://${targetInstance.publicIp}:${targetConfig.port}` : undefined,
        migrationTime,
        errors: []
      };

    } catch (error) {
      const migrationTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      logger.error(`Migration failed for ${applicationId}: ${errorMessage}`);
      
      // Rollback if enabled and failure occurred
      if (options.rollbackOnFailure) {
        try {
          logger.info(`Attempting rollback for ${applicationId}`);
          await this.rollbackMigration(sourceProvider, targetProvider, applicationId);
        } catch (rollbackError) {
          logger.error(`Rollback failed for ${applicationId}:`, rollbackError);
        }
      }

      return {
        success: false,
        sourceProvider,
        targetProvider,
        migratedInstanceId: applicationId,
        migrationTime,
        errors: [errorMessage]
      };
    }
  }

  private static async blueGreenMigration(
    source: ICloudProvider,
    target: ICloudProvider,
    sourceInstance: any,
    targetConfig: DeploymentConfig,
    options: MigrationOptions
  ): Promise<any> {
    logger.info('Executing blue-green migration');

    // Deploy to target (green environment)
    const targetInstance = await target.deployInstance(targetConfig);
    
    // Wait for target to be healthy
    await this.waitForHealthy(target, targetInstance.id, options);
    
    // Switch traffic to target
    logger.info(`Switching traffic to ${targetInstance.id}`);
    
    // Keep source running for rollback capability
    if (!options.rollbackOnFailure) {
      await source.stopInstance(sourceInstance.id);
    }

    return targetInstance;
  }

  private static async rollingMigration(
    source: ICloudProvider,
    target: ICloudProvider,
    sourceInstance: any,
    targetConfig: DeploymentConfig,
    options: MigrationOptions
  ): Promise<any> {
    logger.info('Executing rolling migration');

    // Deploy to target
    const targetInstance = await target.deployInstance(targetConfig);
    
    // Wait for target to be healthy
    await this.waitForHealthy(target, targetInstance.id, options);
    
    // Gradually switch traffic
    logger.info('Gradually switching traffic to target instance');
    
    // Stop source instance
    await source.stopInstance(sourceInstance.id);

    return targetInstance;
  }

  private static async coldMigration(
    source: ICloudProvider,
    target: ICloudProvider,
    sourceInstance: any,
    targetConfig: DeploymentConfig,
    options: MigrationOptions
  ): Promise<any> {
    logger.info('Executing cold migration');

    // Stop source instance
    await source.stopInstance(sourceInstance.id);
    
    // Deploy to target
    const targetInstance = await target.deployInstance(targetConfig);
    
    // Wait for target to be healthy
    await this.waitForHealthy(target, targetInstance.id, options);
    
    return targetInstance;
  }

  private static async waitForHealthy(
    provider: ICloudProvider,
    instanceId: string,
    options: MigrationOptions
  ): Promise<void> {
    const timeout = options.timeout || this.DEFAULT_TIMEOUT;
    const interval = options.healthCheckInterval || this.DEFAULT_HEALTH_CHECK_INTERVAL;
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const health = await provider.checkHealth(instanceId);
      
      if (health.status === 'healthy') {
        logger.info(`Instance ${instanceId} is healthy`);
        return;
      }

      logger.info(`Waiting for instance ${instanceId} to be healthy... Current status: ${health.status}`);
      await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error(`Instance ${instanceId} did not become healthy within ${timeout}ms`);
  }

  private static async rollbackMigration(
    sourceProvider: SupportedProvider,
    targetProvider: SupportedProvider,
    applicationId: string
  ): Promise<void> {
    logger.info(`Rolling back ${applicationId} from ${targetProvider} to ${sourceProvider}`);

    const source = CloudProviderFactory.getProvider(sourceProvider);
    const target = CloudProviderFactory.getProvider(targetProvider);

    // Start source instance
    await source.startInstance(applicationId);
    
    // Stop target instance if it exists
    try {
      const targetInstance = await target.getInstance(applicationId);
      if (targetInstance) {
        await target.stopInstance(targetInstance.id);
      }
    } catch (error) {
      logger.warn('Could not stop target instance during rollback:', error);
    }

    logger.info(`Rollback completed for ${applicationId}`);
  }

  static async estimateMigrationCost(
    sourceProvider: SupportedProvider,
    targetProvider: SupportedProvider,
    config: DeploymentConfig,
    durationHours: number = 24
  ): Promise<{ sourceCost: number; targetCost: number; savings: number }> {
    const source = CloudProviderFactory.getProvider(sourceProvider);
    const target = CloudProviderFactory.getProvider(targetProvider);

    const sourceCostInfo = await source.getCostEstimate('mock-instance');
    const targetCostInfo = await target.getCostEstimate('mock-instance');

    const sourceCost = sourceCostInfo.hourlyCost * durationHours;
    const targetCost = targetCostInfo.hourlyCost * durationHours;
    const savings = Math.max(0, sourceCost - targetCost);

    return {
      sourceCost,
      targetCost,
      savings
    };
  }

  static async validateMigration(
    sourceProvider: SupportedProvider,
    targetProvider: SupportedProvider,
    applicationId: string
  ): Promise<{ canMigrate: boolean; issues: string[] }> {
    const issues: string[] = [];

    try {
      const source = CloudProviderFactory.getProvider(sourceProvider);
      const target = CloudProviderFactory.getProvider(targetProvider);

      // Check if source instance exists
      const sourceInstance = await source.getInstance(applicationId);
      if (!sourceInstance) {
        issues.push(`Source instance ${applicationId} not found`);
      }

      // Validate provider credentials
      const sourceValid = await source.validateCredentials();
      const targetValid = await target.validateCredentials();

      if (!sourceValid) {
        issues.push('Source provider credentials are invalid');
      }

      if (!targetValid) {
        issues.push('Target provider credentials are invalid');
      }

      // Check region compatibility
      if (sourceInstance && !target.supportedRegions.includes(sourceInstance.region)) {
        issues.push(`Target provider does not support region ${sourceInstance.region}`);
      }

    } catch (error) {
      issues.push(`Migration validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return {
      canMigrate: issues.length === 0,
      issues
    };
  }
}
