import { Request, Response } from 'express';
import { getLogs } from '../data/activityLog';
import type { ActivityLogEntry } from '../types';

export const getActivityLogs = (req: Request, res: Response): void => {
  try {
    const { startDate, endDate, userId, action, resource } = req.query;
    let logs = getLogs();

    if (startDate) {
      const start = new Date(startDate as string);
      logs = logs.filter(l => new Date(l.timestamp) >= start);
    }
    if (endDate) {
      const end = new Date(endDate as string);
      end.setHours(23, 59, 59, 999);
      logs = logs.filter(l => new Date(l.timestamp) <= end);
    }
    if (userId) {
      const uid = parseInt(userId as string);
      logs = logs.filter(l => l.userId === uid);
    }
    if (action) {
      logs = logs.filter(l => l.action === action);
    }
    if (resource) {
      logs = logs.filter(l => l.resource === resource);
    }

    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    res.json({ success: true, data: logs, total: logs.length });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Aktivite logları getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata',
    });
  }
};
