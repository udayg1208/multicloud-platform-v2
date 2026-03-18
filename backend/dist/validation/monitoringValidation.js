"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.monitoringValidationSchemas = void 0;
exports.monitoringValidationSchemas = {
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
//# sourceMappingURL=monitoringValidation.js.map