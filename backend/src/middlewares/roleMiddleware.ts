import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';

export const superAdminOnly = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user && req.user.role === 'super_admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as a Super Admin' });
  }
};
