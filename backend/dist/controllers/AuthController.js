"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
class AuthController {
    async register(req, res) {
        const { name, email, password } = req.body;
        const user = {
            id: 'user_' + Math.random().toString(36).substr(2, 9),
            name,
            email,
            createdAt: new Date().toISOString()
        };
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({
            success: true,
            data: { user, token }
        });
    }
    async login(req, res) {
        const { email, password } = req.body;
        const user = {
            id: 'user_' + Math.random().toString(36).substr(2, 9),
            name: 'Demo User',
            email,
            createdAt: new Date().toISOString()
        };
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            success: true,
            data: { user, token }
        });
    }
    async getProfile(req, res) {
        const userId = req.user?.userId;
        res.json({
            success: true,
            data: {
                id: userId,
                name: 'Demo User',
                email: 'demo@example.com',
                createdAt: new Date().toISOString()
            }
        });
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=AuthController.js.map