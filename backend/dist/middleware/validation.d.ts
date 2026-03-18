import { Request, Response, NextFunction } from 'express';
interface ValidationSchema {
    [key: string]: {
        type?: string;
        required?: boolean;
        minLength?: number;
        email?: boolean;
    };
}
export declare const validateRequest: (schema: ValidationSchema) => (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export {};
//# sourceMappingURL=validation.d.ts.map