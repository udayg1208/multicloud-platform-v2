export class MonitoringService {
  private alerts: Array<any> = [];
  private metrics: Map<string, any> = new Map();

  addAlert(alert: any) {
    this.alerts.push({
      ...alert,
      id: `alert_${Date.now()}`,
      timestamp: new Date().toISOString()
    });
  }

  getAlerts(severity?: string) {
    if (severity) {
      return this.alerts.filter(alert => alert.severity === severity);
    }
    return this.alerts;
  }

  recordMetrics(applicationId: string, metrics: any) {
    this.metrics.set(applicationId, {
      ...metrics,
      timestamp: new Date().toISOString()
    });
  }

  getMetrics(applicationId: string) {
    return this.metrics.get(applicationId);
  }

  getHealthStatus(applicationId: string) {
    const metrics = this.getMetrics(applicationId);
    if (!metrics) {
      return { status: 'unknown', responseTime: 0 };
    }
    
    const isHealthy = metrics.cpuUtilization < 80 && 
                     metrics.memoryUtilization < 85;
    
    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      responseTime: metrics.responseTime || 0,
      lastChecked: metrics.timestamp
    };
  }
}
