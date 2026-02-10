import { Request, Response } from 'express';

export class ApplicationController {
  async getApplications(req: Request, res: Response) {
    res.json({
      success: true,
      data: [
        {
          id: 'app_123',
          name: 'demo-app',
          provider: 'aws',
          status: 'running',
          endpoint: 'http://demo.example.com',
          createdAt: new Date().toISOString()
        }
      ]
    });
  }

  async createApplication(req: Request, res: Response) {
    const { name, image, provider, region } = req.body;
    
    res.status(201).json({
      success: true,
      data: {
        id: 'app_' + Math.random().toString(36).substr(2, 9),
        name,
        image,
        provider,
        region,
        status: 'pending',
        createdAt: new Date().toISOString()
      }
    });
  }

  async getApplication(req: Request, res: Response) {
    const { id } = req.params;
    
    res.json({
      success: true,
      data: {
        id,
        name: 'demo-app',
        provider: 'aws',
        status: 'running',
        endpoint: 'http://demo.example.com',
        createdAt: new Date().toISOString()
      }
    });
  }

  async updateApplication(req: Request, res: Response) {
    const { id } = req.params;
    
    res.json({
      success: true,
      data: {
        id,
        ...req.body,
        updatedAt: new Date().toISOString()
      }
    });
  }

  async deleteApplication(req: Request, res: Response) {
    const { id } = req.params;
    
    res.json({
      success: true,
      message: `Application ${id} deleted successfully`
    });
  }

  async startApplication(req: Request, res: Response) {
    const { id } = req.params;
    
    res.json({
      success: true,
      data: {
        id,
        status: 'running',
        endpoint: 'http://demo.example.com'
      }
    });
  }

  async stopApplication(req: Request, res: Response) {
    const { id } = req.params;
    
    res.json({
      success: true,
      data: {
        id,
        status: 'stopped'
      }
    });
  }
}
