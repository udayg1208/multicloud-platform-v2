import { ICloudProvider } from '../interfaces/ICloudProvider';
import { AWSAdapter } from '../adapters/AWSAdapter';
import { AzureAdapter } from '../adapters/AzureAdapter';
import { GCPAdapter } from '../adapters/GCPAdapter';
import { logger } from '../utils/logger';

export type SupportedProvider = 'aws' | 'azure' | 'gcp';

export interface ProviderConfig {
  aws?: {
    region?: string;
    accessKeyId?: string;
    secretAccessKey?: string;
  };
  azure?: {
    subscriptionId: string;
    resourceGroupName?: string;
    clientId?: string;
    clientSecret?: string;
    tenantId?: string;
  };
  gcp?: {
    projectId: string;
    keyFilename?: string;
    credentials?: any;
  };
}

export class CloudProviderFactory {
  private static instances: Map<string, ICloudProvider> = new Map();

  static createProvider(provider: SupportedProvider, config?: ProviderConfig): ICloudProvider {
    const cacheKey = `${provider}-${JSON.stringify(config)}`;
    
    if (this.instances.has(cacheKey)) {
      logger.info(`Returning cached ${provider} provider instance`);
      return this.instances.get(cacheKey)!;
    }

    let providerInstance: ICloudProvider;

    switch (provider) {
      case 'aws':
        providerInstance = new AWSAdapter(config?.aws?.region || 'us-east-1');
        break;
      case 'azure':
        if (!config?.azure?.subscriptionId) {
          throw new Error('Azure subscription ID is required');
        }
        providerInstance = new AzureAdapter(
          config.azure.subscriptionId,
          config.azure.resourceGroupName || 'multicloud-rg'
        );
        break;
      case 'gcp':
        if (!config?.gcp?.projectId) {
          throw new Error('GCP project ID is required');
        }
        providerInstance = new GCPAdapter(config.gcp.projectId);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${provider}`);
    }

    // Validate credentials
    providerInstance.validateCredentials().then(isValid => {
      if (!isValid) {
        logger.error(`Invalid credentials for ${provider} provider`);
      } else {
        logger.info(`Successfully validated ${provider} provider credentials`);
      }
    }).catch(error => {
      logger.error(`Error validating ${provider} provider credentials:`, error);
    });

    this.instances.set(cacheKey, providerInstance);
    logger.info(`Created new ${provider} provider instance`);
    
    return providerInstance;
  }

  static getProvider(provider: SupportedProvider, config?: ProviderConfig): ICloudProvider {
    return this.createProvider(provider, config);
  }

  static getAvailableProviders(): SupportedProvider[] {
    return ['aws', 'azure', 'gcp'];
  }

  static clearCache(): void {
    this.instances.clear();
    logger.info('Cleared provider instance cache');
  }

  static async validateAllProviders(configs: Record<SupportedProvider, ProviderConfig>): Promise<Record<SupportedProvider, boolean>> {
    const results: Record<SupportedProvider, boolean> = {} as any;
    
    for (const provider of this.getAvailableProviders()) {
      try {
        const providerInstance = this.createProvider(provider, configs[provider]);
        results[provider] = await providerInstance.validateCredentials();
      } catch (error) {
        logger.error(`Error validating ${provider} provider:`, error);
        results[provider] = false;
      }
    }
    
    return results;
  }
}
