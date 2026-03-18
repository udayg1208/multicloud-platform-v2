import { Request, Response } from 'express';
export declare class MigrationController {
    switchProvider(req: Request, res: Response): Promise<void>;
    validateMigration(req: Request, res: Response): Promise<void>;
    estimateCosts(req: Request, res: Response): Promise<void>;
    getMigrationHistory(req: Request, res: Response): Promise<void>;
    getMigrationStatus(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=MigrationController.d.ts.map