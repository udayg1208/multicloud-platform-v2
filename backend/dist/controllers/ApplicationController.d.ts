import { Request, Response } from 'express';
export declare class ApplicationController {
    getApplications(req: Request, res: Response): Promise<void>;
    createApplication(req: Request, res: Response): Promise<void>;
    getApplication(req: Request, res: Response): Promise<void>;
    updateApplication(req: Request, res: Response): Promise<void>;
    deleteApplication(req: Request, res: Response): Promise<void>;
    startApplication(req: Request, res: Response): Promise<void>;
    stopApplication(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=ApplicationController.d.ts.map