import { Request, Response, NextFunction } from 'express';
import { getPermissions } from '../data/permissions';
import type { AuthRequest } from './auth';

export const permission = (resource: string, action: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const permissions = getPermissions();
    const key = `${resource}.${action}`;
    const allowedRoles = permissions[key];

    if (!allowedRoles || allowedRoles.length === 0) {
      res.status(403).json({ success: false, message: 'Bu kaynak için yetki tanımlanmamış.' });
      return;
    }

    if (allowedRoles.includes('PUBLIC')) {
      next();
      return;
    }

    if (!req.user) {
      res.status(401).json({ success: false, message: 'Oturum bulunamadı. Lütfen giriş yapın.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Bu işlem için yetkiniz bulunmuyor.' });
      return;
    }

    next();
  };
};
