export declare const applicationValidationSchemas: {
    create: {
        name: {
            type: string;
            required: boolean;
            minLength: number;
        };
        image: {
            type: string;
            required: boolean;
        };
        provider: {
            type: string;
            required: boolean;
        };
        region: {
            type: string;
            required: boolean;
        };
    };
    update: {
        name: {
            type: string;
            minLength: number;
        };
        image: {
            type: string;
        };
        provider: {
            type: string;
        };
        region: {
            type: string;
        };
    };
};
//# sourceMappingURL=applicationValidation.d.ts.map