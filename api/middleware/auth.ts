import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'recruitment-system-secret-key-2025';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: string;
  name: string;
}

declare module 'express' {
  interface Request {
    user?: AuthUser;
  }
}

export const signToken = (user: AuthUser): string => {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' },
  );
};

export const verifyToken = (token: string): AuthUser | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch {
    return null;
  }
};

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ success: false, error: '未提供认证令牌' });
    return;
  }
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ success: false, error: '无效或已过期的令牌' });
    return;
  }
  req.user = user;
  next();
};

export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ success: false, error: '权限不足' });
      return;
    }
    next();
  };
};
