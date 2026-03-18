"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authValidationSchemas = void 0;
exports.authValidationSchemas = {
    register: {
        name: { type: 'string', required: true, minLength: 2 },
        email: { type: 'string', required: true, email: true },
        password: { type: 'string', required: true, minLength: 6 }
    },
    login: {
        email: { type: 'string', required: true, email: true },
        password: { type: 'string', required: true, minLength: 6 }
    }
};
//# sourceMappingURL=authValidation.js.map