"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderController = void 0;
class ProviderController {
    async getProviders(req, res) {
        res.json({
            success: true,
            data: [
                {
                    name: 'aws',
                    supportedRegions: ['us-east-1', 'us-west-2', 'eu-west-1'],
                    status: 'available',
                    instanceTypes: ['t2.micro', 't2.small', 't2.medium']
                },
                {
                    name: 'azure',
                    supportedRegions: ['eastus', 'westus2', 'westeurope'],
                    status: 'available',
                    instanceTypes: ['Standard_B1s', 'Standard_B2s', 'Standard_D2s_v3']
                },
                {
                    name: 'gcp',
                    supportedRegions: ['us-central1', 'us-east1', 'europe-west1'],
                    status: 'available',
                    instanceTypes: ['e2-micro', 'e2-small', 'e2-medium']
                }
            ]
        });
    }
    async getRegions(req, res) {
        const { provider } = req.params;
        const regions = {
            aws: ['us-east-1', 'us-west-2', 'eu-west-1'],
            azure: ['eastus', 'westus2', 'westeurope'],
            gcp: ['us-central1', 'us-east1', 'europe-west1']
        };
        res.json({
            success: true,
            data: regions[provider] || []
        });
    }
    async getInstanceTypes(req, res) {
        const { provider } = req.params;
        const instanceTypes = {
            aws: ['t2.micro', 't2.small', 't2.medium', 't3.micro', 't3.small'],
            azure: ['Standard_B1s', 'Standard_B2s', 'Standard_D2s_v3'],
            gcp: ['e2-micro', 'e2-small', 'e2-medium', 'e2-large']
        };
        res.json({
            success: true,
            data: instanceTypes[provider] || []
        });
    }
    async compareCosts(req, res) {
        res.json({
            success: true,
            data: {
                aws: {
                    instanceType: 't2.micro',
                    hourlyCost: 0.0116,
                    monthlyEstimate: 8.35,
                    currency: 'USD',
                    breakdown: {
                        compute: 6.68,
                        storage: 0.84,
                        network: 0.42,
                        other: 0.42
                    }
                },
                azure: {
                    instanceType: 'Standard_B1s',
                    hourlyCost: 0.0105,
                    monthlyEstimate: 7.56,
                    currency: 'USD',
                    breakdown: {
                        compute: 5.67,
                        storage: 1.13,
                        network: 0.53,
                        other: 0.23
                    }
                },
                gcp: {
                    instanceType: 'e2-micro',
                    hourlyCost: 0.0048,
                    monthlyEstimate: 3.46,
                    currency: 'USD',
                    breakdown: {
                        compute: 2.94,
                        storage: 0.28,
                        network: 0.17,
                        other: 0.07
                    }
                }
            }
        });
    }
    async checkProvidersHealth(req, res) {
        res.json({
            success: true,
            data: {
                aws: {
                    status: 'healthy',
                    lastChecked: new Date().toISOString(),
                    responseTime: 45
                },
                azure: {
                    status: 'healthy',
                    lastChecked: new Date().toISOString(),
                    responseTime: 52
                },
                gcp: {
                    status: 'healthy',
                    lastChecked: new Date().toISOString(),
                    responseTime: 38
                }
            }
        });
    }
}
exports.ProviderController = ProviderController;
//# sourceMappingURL=ProviderController.js.map