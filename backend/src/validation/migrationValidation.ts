export const migrationValidationSchemas = {
  switch: {
    sourceProvider: { type: 'string', required: true },
    targetProvider: { type: 'string', required: true },
    applicationId: { type: 'string', required: true },
    strategy: { type: 'string' }
  },
  validate: {
    sourceProvider: { type: 'string', required: true },
    targetProvider: { type: 'string', required: true },
    applicationId: { type: 'string', required: true }
  },
  costEstimate: {
    sourceProvider: { type: 'string', required: true },
    targetProvider: { type: 'string', required: true },
    config: { type: 'object', required: true }
  }
};
