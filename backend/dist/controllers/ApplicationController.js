"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationController = void 0;
class ApplicationController {
    async getApplications(req, res) {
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
    async createApplication(req, res) {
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
    async getApplication(req, res) {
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
    async updateApplication(req, res) {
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
    async deleteApplication(req, res) {
        const { id } = req.params;
        res.json({
            success: true,
            message: `Application ${id} deleted successfully`
        });
    }
    async startApplication(req, res) {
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
    async stopApplication(req, res) {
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
exports.ApplicationController = ApplicationController;
//# sourceMappingURL=ApplicationController.js.map