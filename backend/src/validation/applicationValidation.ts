export const applicationValidationSchemas = {
  create: {
    name: { type: 'string', required: true, minLength: 2 },
    image: { type: 'string', required: true },
    provider: { type: 'string', required: true },
    region: { type: 'string', required: true }
  },
  update: {
    name: { type: 'string', minLength: 2 },
    image: { type: 'string' },
    provider: { type: 'string' },
    region: { type: 'string' }
  }
};
