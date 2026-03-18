"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrationValidationSchemas = void 0;
exports.migrationValidationSchemas = {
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
//# sourceMappingURL=migrationValidation.js.map