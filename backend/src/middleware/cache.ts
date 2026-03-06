import { Request, Response, NextFunction } from 'express';

// Simple in-memory cache for demo
const cache = new Map<string, { data: any; expiry: number }>();

export const cacheMiddleware = (ttl: number = 300000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.originalUrl;
    const cached = cache.get(key);
    
    if (cached && cached.expiry > Date.now()) {
      return res.json(cached.data);
    }
    
    // Override res.json to cache responses
    const originalJson = res.json;
    res.json = function(data: any) {
      cache.set(key, { data, expiry: Date.now() + ttl });
      return originalJson.call(this, data);
    };
    
    next();
  };
};
