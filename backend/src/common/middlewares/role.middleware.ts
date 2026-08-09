import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    
    if (!user || !roles.includes(user.role)) {
      return next(new AppError(403, 'You do not have permission for this action'));
    }
    
    next();
  };
};
