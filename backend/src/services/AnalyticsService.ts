export interface ApiMetric {
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
  timestamp: string;
  userId?: string;
  userAgent?: string;
}

export interface UsageStats {
  totalRequests: number;
  uniqueUsers: number;
  averageResponseTime: number;
  errorRate: number;
  mostUsedEndpoints: Array<{ endpoint: string; count: number }>;
  hourlyStats: Array<{ hour: number; requests: number }>;
}

export class AnalyticsService {
  private metrics: ApiMetric[] = [];
  private userSessions: Map<string, Set<string>> = new Map();

  recordMetric(metric: ApiMetric): void {
    this.metrics.push(metric);
    
    // Track user sessions
    if (metric.userId) {
      if (!this.userSessions.has(metric.userId)) {
        this.userSessions.set(metric.userId, new Set());
      }
      this.userSessions.get(metric.userId)!.add(metric.endpoint);
    }
    
    // Keep only last 10000 metrics to prevent memory issues
    if (this.metrics.length > 10000) {
      this.metrics = this.metrics.slice(-10000);
    }
  }

  getUsageStats(timeRange: 'hour' | 'day' | 'week' = 'day'): UsageStats {
    const now = new Date();
    const timeRangeMs = this.getTimeRangeMs(timeRange);
    const cutoffTime = new Date(now.getTime() - timeRangeMs);
    
    const recentMetrics = this.metrics.filter(m => 
      new Date(m.timestamp) >= cutoffTime
    );

    const totalRequests = recentMetrics.length;
    const uniqueUsers = new Set(recentMetrics.map(m => m.userId).filter(Boolean)).size;
    const averageResponseTime = recentMetrics.reduce((sum, m) => sum + m.responseTime, 0) / totalRequests || 0;
    const errorRate = recentMetrics.filter(m => m.statusCode >= 400).length / totalRequests || 0;

    // Most used endpoints
    const endpointCounts = new Map<string, number>();
    recentMetrics.forEach(m => {
      endpointCounts.set(m.endpoint, (endpointCounts.get(m.endpoint) || 0) + 1);
    });
    
    const mostUsedEndpoints = Array.from(endpointCounts.entries())
      .map(([endpoint, count]) => ({ endpoint, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Hourly stats
    const hourlyStats = this.getHourlyStats(recentMetrics);

    return {
      totalRequests,
      uniqueUsers,
      averageResponseTime,
      errorRate,
      mostUsedEndpoints,
      hourlyStats
    };
  }

  private getTimeRangeMs(range: 'hour' | 'day' | 'week'): number {
    switch (range) {
      case 'hour': return 60 * 60 * 1000;
      case 'day': return 24 * 60 * 60 * 1000;
      case 'week': return 7 * 24 * 60 * 60 * 1000;
    }
  }

  private getHourlyStats(metrics: ApiMetric[]): Array<{ hour: number; requests: number }> {
    const hourlyCounts = new Map<number, number>();
    
    metrics.forEach(m => {
      const hour = new Date(m.timestamp).getHours();
      hourlyCounts.set(hour, (hourlyCounts.get(hour) || 0) + 1);
    });

    return Array.from({ length: 24 }, (_, hour) => ({
      hour,
      requests: hourlyCounts.get(hour) || 0
    }));
  }

  getEndpointMetrics(endpoint: string, timeRange: 'hour' | 'day' | 'week' = 'day') {
    const now = new Date();
    const timeRangeMs = this.getTimeRangeMs(timeRange);
    const cutoffTime = new Date(now.getTime() - timeRangeMs);
    
    const endpointMetrics = this.metrics.filter(m => 
      m.endpoint === endpoint && new Date(m.timestamp) >= cutoffTime
    );

    const totalRequests = endpointMetrics.length;
    const averageResponseTime = endpointMetrics.reduce((sum, m) => sum + m.responseTime, 0) / totalRequests || 0;
    const errorRate = endpointMetrics.filter(m => m.statusCode >= 400).length / totalRequests || 0;

    return {
      endpoint,
      totalRequests,
      averageResponseTime,
      errorRate,
      statusDistribution: this.getStatusDistribution(endpointMetrics)
    };
  }

  private getStatusDistribution(metrics: ApiMetric[]) {
    const distribution = new Map<number, number>();
    
    metrics.forEach(m => {
      distribution.set(m.statusCode, (distribution.get(m.statusCode) || 0) + 1);
    });

    return Object.fromEntries(distribution);
  }

  getUserActivity(userId: string) {
    const userMetrics = this.metrics.filter(m => m.userId === userId);
    const endpoints = this.userSessions.get(userId) || new Set();
    
    return {
      userId,
      totalRequests: userMetrics.length,
      uniqueEndpoints: endpoints.size,
      averageResponseTime: userMetrics.reduce((sum, m) => sum + m.responseTime, 0) / userMetrics.length || 0,
      lastActivity: userMetrics.length > 0 ? userMetrics[userMetrics.length - 1].timestamp : null,
      mostUsedEndpoints: this.getMostUsedEndpointsForUser(userMetrics)
    };
  }

  private getMostUsedEndpointsForUser(metrics: ApiMetric[]) {
    const endpointCounts = new Map<string, number>();
    metrics.forEach(m => {
      endpointCounts.set(m.endpoint, (endpointCounts.get(m.endpoint) || 0) + 1);
    });
    
    return Array.from(endpointCounts.entries())
      .map(([endpoint, count]) => ({ endpoint, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  getPerformanceMetrics() {
    const recentMetrics = this.metrics.slice(-1000); // Last 1000 requests
    
    const responseTimePercentiles = this.calculatePercentiles(
      recentMetrics.map(m => m.responseTime)
    );

    return {
      averageResponseTime: recentMetrics.reduce((sum, m) => sum + m.responseTime, 0) / recentMetrics.length || 0,
      p50: responseTimePercentiles.p50,
      p95: responseTimePercentiles.p95,
      p99: responseTimePercentiles.p99,
      requestsPerSecond: this.calculateRPS(recentMetrics)
    };
  }

  private calculatePercentiles(values: number[]) {
    const sorted = values.slice().sort((a, b) => a - b);
    return {
      p50: sorted[Math.floor(sorted.length * 0.5)] || 0,
      p95: sorted[Math.floor(sorted.length * 0.95)] || 0,
      p99: sorted[Math.floor(sorted.length * 0.99)] || 0
    };
  }

  private calculateRPS(metrics: ApiMetric[]) {
    if (metrics.length < 2) return 0;
    
    const oldest = new Date(metrics[0].timestamp).getTime();
    const newest = new Date(metrics[metrics.length - 1].timestamp).getTime();
    const durationSeconds = (newest - oldest) / 1000;
    
    return durationSeconds > 0 ? metrics.length / durationSeconds : 0;
  }
}
