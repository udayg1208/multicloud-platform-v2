"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MonitoringController = void 0;
class MonitoringController {
    async getHealth(req, res) {
        const { applicationId } = req.params;
        res.json({
            success: true,
            data: {
                status: 'healthy',
                responseTime: 45.2,
                lastChecked: new Date().toISOString(),
                details: {
                    instanceState: 'running',
                    provider: 'aws'
                }
            }
        });
    }
    async getMetrics(req, res) {
        const { applicationId } = req.params;
        res.json({
            success: true,
            data: [
                {
                    cpuUtilization: 25.5,
                    memoryUtilization: 60.2,
                    networkIn: 1024000,
                    networkOut: 512000,
                    diskUsage: 15.3,
                    timestamp: new Date().toISOString()
                }
            ]
        });
    }
    async getLogs(req, res) {
        const { applicationId } = req.params;
        res.json({
            success: true,
            data: [
                {
                    timestamp: new Date().toISOString(),
                    level: 'INFO',
                    message: 'Application started successfully',
                    source: 'aws-instance-i-123456789',
                    metadata: {
                        instanceId: 'i-123456789',
                        region: 'us-east-1'
                    }
                }
            ]
        });
    }
    async getAlerts(req, res) {
        res.json({
            success: true,
            data: [
                {
                    id: 'alert_123',
                    applicationId: 'app_123',
                    severity: 'medium',
                    status: 'active',
                    message: 'High CPU usage detected',
                    createdAt: new Date().toISOString()
                }
            ]
        });
    }
    async getSummary(req, res) {
        res.json({
            success: true,
            data: {
                totalApplications: 5,
                healthyApplications: 4,
                unhealthyApplications: 1,
                totalAlerts: 3,
                criticalAlerts: 1,
                providers: {
                    aws: {
                        applications: 3,
                        healthy: 2
                    },
                    azure: {
                        applications: 1,
                        healthy: 1
                    },
                    gcp: {
                        applications: 1,
                        healthy: 1
                    }
                }
            }
        });
    }
}
exports.MonitoringController = MonitoringController;
//# sourceMappingURL=MonitoringController.js.map