// Main entry point for the Cloud Adapter SDK
export { ICloudProvider } from './interfaces/ICloudProvider';
export { DeploymentConfig, Instance, HealthCheck, Metrics, CostInfo, LogEntry, MigrationResult } from './interfaces/ICloudProvider';

export { AWSAdapter } from './adapters/AWSAdapter';
export { AzureAdapter } from './adapters/AzureAdapter';
export { GCPAdapter } from './adapters/GCPAdapter';

export { CloudProviderFactory, SupportedProvider, ProviderConfig } from './factory/CloudProviderFactory';
export { MigrationService, MigrationOptions } from './services/MigrationService';

export { logger } from './utils/logger';

// Convenience function for quick provider switching
export async function switchProvider(
  sourceProvider: SupportedProvider,
  targetProvider: SupportedProvider,
  applicationId: string,
  options?: MigrationOptions
): Promise<MigrationResult> {
  return MigrationService.switchProvider(sourceProvider, targetProvider, applicationId, options);
}

// Version information
export const VERSION = '1.0.0';
