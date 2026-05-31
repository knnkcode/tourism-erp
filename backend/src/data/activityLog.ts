import { Request } from 'express';
import { loadFromFile, saveToFile } from './storage';
import type { ActivityLogEntry } from '../types';
import type { AuthRequest } from '../middleware/auth';

const DB_KEY = 'activityLogs';

let mockLogs: ActivityLogEntry[] = loadFromFile(DB_KEY, []);

export function logActivity(
  req: Request,
  action: ActivityLogEntry['action'],
  resource: string,
  resourceId: number | undefined,
  description: string,
  details?: Record<string, any>
): void {
  const authReq = req as AuthRequest;
  const user = authReq.user;
  if (!user) return;

  const entry: ActivityLogEntry = {
    id: mockLogs.length > 0 ? Math.max(...mockLogs.map(l => l.id)) + 1 : 1,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action,
    resource,
    resourceId,
    description,
    details: details || undefined,
    timestamp: new Date().toISOString(),
  };
  mockLogs.push(entry);
  saveToFile(DB_KEY, mockLogs);
}

export function getLogs(): ActivityLogEntry[] {
  return mockLogs;
}
