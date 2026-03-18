import { Request, Response } from 'express';
export declare class MonitoringController {
    getHealth(req: Request, res: Response): Promise<void>;
    getMetrics(req: Request, res: Response): Promise<void>;
    getLogs(req: Request, res: Response): Promise<void>;
    getAlerts(req: Request, res: Response): Promise<void>;
    getSummary(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=MonitoringController.d.ts.map