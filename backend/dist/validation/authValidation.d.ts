export declare const authValidationSchemas: {
    register: {
        name: {
            type: string;
            required: boolean;
            minLength: number;
        };
        email: {
            type: string;
            required: boolean;
            email: boolean;
        };
        password: {
            type: string;
            required: boolean;
            minLength: number;
        };
    };
    login: {
        email: {
            type: string;
            required: boolean;
            email: boolean;
        };
        password: {
            type: string;
            required: boolean;
            minLength: number;
        };
    };
};
//# sourceMappingURL=authValidation.d.ts.map