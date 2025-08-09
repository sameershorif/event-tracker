import { Request as ExpressRequest, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends ExpressRequest { userId?: string; }

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Missing or invalid Authorization header' });
    }
    try {
        const decoded = jwt.verify(authHeader.slice(7), env.JWT_SECRET) as JwtPayload & { id?: string };
        if (!decoded?.id) return res.status(401).json({ message: 'Invalid token payload' });
        req.userId = decoded.id;
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};