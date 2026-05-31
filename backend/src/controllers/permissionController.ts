import { Request, Response } from 'express';
import { getPermissions, savePermissions, resetPermissions } from '../data/permissions';

export const getAllPermissions = (req: Request, res: Response): void => {
  const permissions = getPermissions();
  res.json({ success: true, data: permissions });
};

export const updatePermissions = (req: Request, res: Response): void => {
  const { permissions } = req.body;

  if (!permissions || typeof permissions !== 'object') {
    res.status(400).json({ success: false, message: 'Geçersiz yetki verisi.' });
    return;
  }

  for (const [key, roles] of Object.entries(permissions)) {
    if (!Array.isArray(roles)) {
      res.status(400).json({ success: false, message: `"${key}" için geçersiz rol listesi.` });
      return;
    }
    const validRoles = ['SUPER_ADMIN', 'OPERATOR', 'DRIVER', 'PUBLIC'];
    for (const role of roles) {
      if (!validRoles.includes(role as string)) {
        res.status(400).json({ success: false, message: `"${key}" için geçersiz rol: ${role}` });
        return;
      }
    }
  }

  savePermissions(permissions as Record<string, string[]>);
  res.json({ success: true, data: permissions, message: 'Yetkiler başarıyla güncellendi.' });
};

export const resetAllPermissions = (req: Request, res: Response): void => {
  resetPermissions();
  const permissions = getPermissions();
  res.json({ success: true, data: permissions, message: 'Yetkiler varsayılana sıfırlandı.' });
};
