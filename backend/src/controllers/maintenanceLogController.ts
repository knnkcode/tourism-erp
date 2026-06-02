import { Request, Response } from 'express';
import { mockMaintenanceLogs, mockVehicles, saveMaintenanceLogs, saveVehicles } from '../data/mockData';
import type { VehicleMaintenanceLog, Vehicle } from '../types';
import { logActivity } from '../data/activityLog';
import { getNextId, reseedCounter } from '../data/storage';

function getActiveStatuses(vehicleId: number): string[] {
  const active = mockMaintenanceLogs.filter((l: VehicleMaintenanceLog) =>
    l.vehicleId === vehicleId && !l.completed
  );
  const statuses = [...new Set(active.map((l: VehicleMaintenanceLog) => l.statusType))];
  return statuses;
}

function recalcVehicleStatus(vehicleId: number): void {
  const activeStatuses = getActiveStatuses(vehicleId);
  const idx = mockVehicles.findIndex((v: Vehicle) => v.id === vehicleId);
  if (idx === -1) return;
  if (activeStatuses.length > 0) {
    const primary = activeStatuses.includes('ARIZALI') ? 'ARIZALI' : 'BAKIMDA';
    if (mockVehicles[idx].status !== primary) {
      mockVehicles[idx] = { ...mockVehicles[idx], status: primary as Vehicle['status'] };
      saveVehicles();
    }
  } else {
    if (mockVehicles[idx].status === 'BAKIMDA' || mockVehicles[idx].status === 'ARIZALI') {
      mockVehicles[idx] = { ...mockVehicles[idx], status: 'MÜSAİT' as Vehicle['status'] };
      saveVehicles();
    }
  }
}

export const getAllLogs = (req: Request, res: Response): void => {
  try {
    const vehicleId = req.query.vehicleId ? parseInt(req.query.vehicleId as string) : undefined;
    let logs = mockMaintenanceLogs;
    if (vehicleId) {
      logs = logs.filter((l: VehicleMaintenanceLog) => l.vehicleId === vehicleId);
    }
    logs.sort((a: VehicleMaintenanceLog, b: VehicleMaintenanceLog) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ success: true, data: logs, total: logs.length });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Bakım kayıtları getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const addLog = (req: Request, res: Response): void => {
  try {
    const { vehicleId, statusType, description, estimatedReturnDate, cost } = req.body;
    if (!vehicleId || !statusType || !description) {
      res.status(400).json({ success: false, message: 'vehicleId, statusType ve description zorunludur' });
      return;
    }
    reseedCounter('maintenanceLogId', Math.max(...mockMaintenanceLogs.map((r: any) => r.id), 0));
    const newLog: VehicleMaintenanceLog = {
      id: getNextId('maintenanceLogId'),
      vehicleId: parseInt(vehicleId),
      statusType,
      description,
      estimatedReturnDate: estimatedReturnDate || undefined,
      cost: cost ? Number(cost) : undefined,
      createdAt: new Date().toISOString(),
      completed: false
    };
    mockMaintenanceLogs.push(newLog);
    saveMaintenanceLogs();
    recalcVehicleStatus(newLog.vehicleId);
    logActivity(req, 'create', 'maintenanceLog', newLog.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newLog.description} bakım kaydı eklendi`, { created: { description: newLog.description, statusType: newLog.statusType, vehicleId: newLog.vehicleId } });
    res.status(201).json({ success: true, data: newLog });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Bakım kaydı eklenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const completeLog = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockMaintenanceLogs.findIndex((l: VehicleMaintenanceLog) => l.id === id);
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Kayıt bulunamadı' });
      return;
    }
    mockMaintenanceLogs[index] = {
      ...mockMaintenanceLogs[index],
      completed: true,
      completedAt: new Date().toISOString()
    };
    saveMaintenanceLogs();
    recalcVehicleStatus(mockMaintenanceLogs[index].vehicleId);
    logActivity(req, 'update', 'maintenanceLog', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından bakım kaydı tamamlandı`, { changes: { completed: { from: false, to: true }, completedAt: { from: null, to: new Date().toISOString() } } });
    res.json({ success: true, data: mockMaintenanceLogs[index] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kayıt kapatılırken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};
