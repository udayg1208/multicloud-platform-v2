export const monitoringValidationSchemas = {
  getMetrics: {
    startTime: { type: 'string' },
    endTime: { type: 'string' },
    interval: { type: 'string' }
  },
  getLogs: {
    startTime: { type: 'string' },
    endTime: { type: 'string' },
    level: { type: 'string' },
    limit: { type: 'string' }
  }
};
