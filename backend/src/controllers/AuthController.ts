import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';

export class AuthController {
  async register(req: Request, res: Response) {
    const { name, email, password } = req.body;
    
    const user = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      createdAt: new Date().toISOString()
    };

    const token = jwt.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      success: true,
      data: { user, token }
    });
  }

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    
    const user = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name: 'Demo User',
      email,
      createdAt: new Date().toISOString()
    };

    const token = jwt.sign({ userId: user.id, email }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      success: true,
      data: { user, token }
    });
  }

  async getProfile(req: Request, res: Response) {
    const userId = (req as any).user?.userId;
    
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
