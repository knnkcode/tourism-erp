import { Request, Response } from 'express';
import { mockVehicles, mockDrivers, mockTours, mockRentals, mockMaintenanceLogs, saveVehicles, saveMaintenanceLogs } from '../data/mockData';
import { getNextId, reseedCounter } from '../data/storage';
import type { Vehicle, VehicleMaintenanceLog } from '../types';
import { logActivity } from '../data/activityLog';

function getActiveMaintenanceStatuses(vehicleId: number): string[] {
  const active = mockMaintenanceLogs.filter((l: VehicleMaintenanceLog) =>
    l.vehicleId === vehicleId && !l.completed
  );
  return [...new Set(active.map((l: VehicleMaintenanceLog) => l.statusType))];
}

export const getAllVehicles = (req: Request, res: Response): void => {
  try {
    recalculateVehicleStatuses();
    let vehicles = mockVehicles.map(v => {
      const activeStatuses = getActiveMaintenanceStatuses(v.id);
      return { ...v, activeMaintenanceStatuses: activeStatuses };
    });
    const type = req.query.type as string;
    if (type && (type === 'vip' || type === 'rental')) {
      vehicles = vehicles.filter((v: any) => v.vehicleType === type);
    }
    res.json({
      success: true,
      data: vehicles,
      total: vehicles.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araçlar getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getVehicleById = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const vehicle = mockVehicles.find((v: Vehicle) => v.id === id);

    if (!vehicle) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan araç bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: vehicle
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araç getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getVehiclesByStatus = (req: Request, res: Response): void => {
  try {
    const status = req.params.status;
    const vehicles = mockVehicles.filter((v: Vehicle) => v.status === status);

    if (vehicles.length === 0) {
      res.status(404).json({
        success: false,
        message: `${status} durumunda araç bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: vehicles,
      total: vehicles.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araçlar filtrelenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getVehiclesBySegment = (req: Request, res: Response): void => {
  try {
    const segment = req.params.segment;
    const vehicles = mockVehicles.filter((v: Vehicle) => v.segment === segment);

    if (vehicles.length === 0) {
      res.status(404).json({
        success: false,
        message: `${segment} segmentinde araç bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: vehicles,
      total: vehicles.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araçlar filtrelenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const calculateVehicleCost = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const days = parseInt(req.params.days as string);
    const vehicle = mockVehicles.find((v: Vehicle) => v.id === id);

    if (!vehicle) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan araç bulunamadı`
      });
      return;
    }

    const dailyFixedCost = (vehicle.insuranceCost + vehicle.cascoCost + vehicle.mtvCost + vehicle.maintenanceCost) / 30;
    const estimatedFuelCost = 33;
    const totalDailyCost = dailyFixedCost + estimatedFuelCost;
    const totalCostForDays = totalDailyCost * days;

    res.json({
      success: true,
      data: {
        vehicleId: vehicle.id,
        vehicleName: `${vehicle.brand} ${vehicle.model}`,
        days: days,
        dailyFixedCost: Math.round(dailyFixedCost),
        estimatedFuelCost: estimatedFuelCost,
        totalDailyCost: Math.round(totalDailyCost),
        totalCostForDays: Math.round(totalCostForDays)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Maliyet hesaplanırken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const recalculateVehicleStatuses = (): void => {
  const now = new Date().toISOString().split('T')[0];
  mockVehicles.forEach((v: Vehicle, idx: number) => {
    const hasActiveLog = mockMaintenanceLogs.some((l: any) =>
      l.vehicleId === v.id && !l.completed
    );
    if (hasActiveLog) return;
    if (v.status === 'PASIF' || v.status === 'BAKIMDA') return;
    const isBusy = mockTours.some((t: any) =>
      t.vehicleId === v.id &&
      t.status === 'AKTİF' &&
      t.endDate >= now
    ) || mockRentals.some((r: any) =>
      r.vehicleId === v.id &&
      r.status === 'AKTİF' &&
      r.endDate >= now
    );
    const newStatus = isBusy ? 'KİRALI' : 'MÜSAİT';
    if (v.status !== newStatus) {
      mockVehicles[idx] = { ...mockVehicles[idx], status: newStatus };
    }
  });
  saveVehicles();
};

export const getVehicleStatistics = (req: Request, res: Response): void => {
  try {
    const stats = {
      total: mockVehicles.length,
      bySegment: {
        EKONOMİ: mockVehicles.filter((v: Vehicle) => v.segment === 'EKONOMİ').length,
        ORTA: mockVehicles.filter((v: Vehicle) => v.segment === 'ORTA').length,
        PREMIUM: mockVehicles.filter((v: Vehicle) => v.segment === 'PREMIUM').length
      },
      byStatus: {
        MÜSAİT: mockVehicles.filter((v: Vehicle) => v.status === 'MÜSAİT').length,
        KİRALI: mockVehicles.filter((v: Vehicle) => v.status === 'KİRALI').length,
        BAKIMDA: mockVehicles.filter((v: Vehicle) => v.status === 'BAKIMDA').length,
        ARIZALI: mockVehicles.filter((v: Vehicle) => v.status === 'ARIZALI').length,
        PASIF: mockVehicles.filter((v: Vehicle) => v.status === 'PASIF').length
      },
      byFuelType: {
        BENZİN: mockVehicles.filter((v: Vehicle) => v.fuelType === 'BENZİN').length,
        DİZEL: mockVehicles.filter((v: Vehicle) => v.fuelType === 'DİZEL').length
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'İstatistikler hesaplanırken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};
export const addVehicle = (req: Request, res: Response): void => {
  try {
    const { plate, brand, model, vehicleType, segment, fuelType, year, status, insuranceCost, cascoCost, mtvCost, maintenanceCost, ownerName, driverName, driverId, isOzmal, km, insuranceStartDate, hasCasco, cascoEndDate, vin } = req.body;
    
    console.log(`[addVehicle] received: plate="${plate}" brand="${brand}" model="${model}" vehicleType="${vehicleType}"`);

    if (plate) {
      const existing = mockVehicles.find((v: Vehicle) => v.plate === plate);
      if (existing) {
        res.status(400).json({ success: false, message: 'Bu plaka ile kayıtlı bir araç zaten mevcut!' });
        return;
      }
    }
    reseedCounter('vehicleId', Math.max(...mockVehicles.map(v => v.id), 0));
    const nextId = getNextId('vehicleId');
    const newVehicle: Vehicle = {
      id: nextId,
      plate: plate || '',
      brand: brand || '',
      model: model || '',
      vehicleType: vehicleType || 'vip',
      segment: segment || 'EKONOMİ',
      fuelType: fuelType || 'BENZİN',
      year: year || 2024,
      status: status || 'MÜSAİT',
      insuranceCost: insuranceCost || 0,
      cascoCost: cascoCost || 0,
      mtvCost: mtvCost || 0,
      maintenanceCost: maintenanceCost || 0,
      ownerName: ownerName || '',
      driverName: driverName || '',
      driverId: driverId || undefined,
      isOzmal: isOzmal || '',
      km: km || 0,
      insuranceStartDate: insuranceStartDate || '',
      hasCasco: hasCasco || '',
      cascoEndDate: cascoEndDate || '',
      vin: vin || ''
    };
    
    mockVehicles.push(newVehicle);
    saveVehicles();
    logActivity(req, 'create', 'vehicle', newVehicle.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newVehicle.plate} plakalı araç eklendi`, { created: { plate: newVehicle.plate, brand: newVehicle.brand, model: newVehicle.model } });
    res.json({ success: true, data: newVehicle });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araç eklenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const updateVehicle = (req: Request, res: Response): void => {
  console.log('>>> UPDATE VEHICLE API CALLED <<<');
  try {
    const id = parseInt(req.params.id as string);
    const index = mockVehicles.findIndex((v: Vehicle) => v.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan araç bulunamadı`
      });
      return;
    }
    
    const currentVehicle = mockVehicles[index];
    console.log('>>> UPDATE VEHICLE BODY:', JSON.stringify(req.body));
    console.log('>>> UPDATE VEHICLE hasCasco:', req.body.hasCasco, 'cascoEndDate:', req.body.cascoEndDate);
    const oldState = {
      vehicleType: currentVehicle.vehicleType,
      driverId: currentVehicle.driverId,
      driverName: currentVehicle.driverName,
      insuranceCost: currentVehicle.insuranceCost,
      cascoCost: currentVehicle.cascoCost,
      mtvCost: currentVehicle.mtvCost,
      maintenanceCost: currentVehicle.maintenanceCost,
      fuelCost: currentVehicle.fuelCost,
      tireCost: currentVehicle.tireCost,
      extraMaintenance: currentVehicle.extraMaintenance,
      extraMaintenanceDesc: currentVehicle.extraMaintenanceDesc,
      otherCost: currentVehicle.otherCost,
      otherCostDesc: currentVehicle.otherCostDesc,
      status: currentVehicle.status,
      statusNote: currentVehicle.statusNote,
      ownerName: currentVehicle.ownerName,
      isOzmal: currentVehicle.isOzmal,
      km: currentVehicle.km,
      insuranceStartDate: currentVehicle.insuranceStartDate,
      vin: currentVehicle.vin
    };
    const { updatedAt, editingExpenseIndex, ownerName, driverName, driverId, isOzmal, km, history, status, statusNote, ...expenseData } = req.body;

    let newStatus = currentVehicle.status;
    if (status !== undefined) {
      newStatus = status;
    }
    let newStatusNote = currentVehicle.statusNote;
    if (newStatus === 'BAKIMDA' || newStatus === 'ARIZALI' || newStatus === 'PASIF') {
      if (statusNote !== undefined) newStatusNote = statusNote;
    } else {
      newStatusNote = undefined;
    }
    
    let expenses = currentVehicle.expenses || [];
    
    // Şoför ataması - sadece driverId null olduğunda temizle
    let newDriverName = currentVehicle.driverName || '';
    if (driverId === null) {
      newDriverName = '';
    } else if (driverId && driverId !== null) {
      const driver = mockDrivers.find((d: any) => d.id === driverId);
      if (driver) {
        newDriverName = driver.name;
      }
    }
    
    if (history && Array.isArray(history) && history.length > 0) {
      const newHistory = history.map((h: any) => ({
        insuranceCost: h.type === 'insuranceCost' ? h.amount : 0,
        cascoCost: h.type === 'cascoCost' ? h.amount : 0,
        mtvCost: h.type === 'mtvCost' ? h.amount : 0,
        maintenanceCost: h.type === 'maintenanceCost' ? h.amount : 0,
        fuelCost: h.type === 'fuelCost' ? h.amount : 0,
        tireCost: h.type === 'tireCost' ? h.amount : 0,
        extraMaintenance: h.type === 'extraMaintenance' ? h.amount : 0,
        otherCost: h.type === 'otherCost' ? h.amount : 0,
        desc: h.desc || '',
        doneBy: h.doneBy || '',
        status: 'completed',
        updatedAt: h.updatedAt || new Date().toISOString()
      }));
      expenses = [...expenses, ...newHistory];
    }
    
    const updatedVehicle = { 
      ...currentVehicle, 
      vehicleType: req.body.vehicleType !== undefined ? req.body.vehicleType : currentVehicle.vehicleType,
      driverId: driverId !== undefined ? driverId : currentVehicle.driverId,
      driverName: newDriverName,
      insuranceCost: req.body.insuranceCost !== undefined ? Number(req.body.insuranceCost) : currentVehicle.insuranceCost,
      cascoCost: req.body.cascoCost !== undefined ? Number(req.body.cascoCost) : currentVehicle.cascoCost,
      mtvCost: req.body.mtvCost !== undefined ? Number(req.body.mtvCost) : currentVehicle.mtvCost,
      maintenanceCost: req.body.maintenanceCost !== undefined ? Number(req.body.maintenanceCost) : currentVehicle.maintenanceCost,
      fuelCost: req.body.fuelCost !== undefined ? Number(req.body.fuelCost) : currentVehicle.fuelCost,
      tireCost: req.body.tireCost !== undefined ? Number(req.body.tireCost) : currentVehicle.tireCost,
      extraMaintenance: req.body.extraMaintenance !== undefined ? Number(req.body.extraMaintenance) : currentVehicle.extraMaintenance,
      extraMaintenanceDesc: req.body.extraMaintenanceDesc !== undefined ? req.body.extraMaintenanceDesc : currentVehicle.extraMaintenanceDesc,
      otherCost: req.body.otherCost !== undefined ? Number(req.body.otherCost) : currentVehicle.otherCost,
      otherCostDesc: req.body.otherCostDesc !== undefined ? req.body.otherCostDesc : currentVehicle.otherCostDesc,
      status: newStatus,
      statusNote: newStatusNote,
      ownerName: req.body.ownerName !== undefined ? req.body.ownerName : currentVehicle.ownerName,
      isOzmal: isOzmal !== undefined ? isOzmal : currentVehicle.isOzmal,
      km: km !== undefined ? Number(km) : currentVehicle.km,
      insuranceStartDate: req.body.insuranceStartDate !== undefined ? req.body.insuranceStartDate : currentVehicle.insuranceStartDate,
      hasCasco: req.body.hasCasco !== undefined ? req.body.hasCasco : currentVehicle.hasCasco,
      cascoEndDate: req.body.cascoEndDate !== undefined ? req.body.cascoEndDate : currentVehicle.cascoEndDate,
      vin: req.body.vin !== undefined ? req.body.vin : currentVehicle.vin,
      expenses: expenses
    };
    
    mockVehicles[index] = updatedVehicle;
    saveVehicles();
    
    const changes: Record<string, { from: any; to: any }> = {};
    if (updatedVehicle.vehicleType !== oldState.vehicleType) changes.vehicleType = { from: oldState.vehicleType, to: updatedVehicle.vehicleType };
    if (updatedVehicle.driverId !== oldState.driverId) changes.driverId = { from: oldState.driverId, to: updatedVehicle.driverId };
    if (updatedVehicle.driverName !== oldState.driverName) changes.driverName = { from: oldState.driverName, to: updatedVehicle.driverName };
    if (updatedVehicle.insuranceCost !== oldState.insuranceCost) changes.insuranceCost = { from: oldState.insuranceCost, to: updatedVehicle.insuranceCost };
    if (updatedVehicle.cascoCost !== oldState.cascoCost) changes.cascoCost = { from: oldState.cascoCost, to: updatedVehicle.cascoCost };
    if (updatedVehicle.mtvCost !== oldState.mtvCost) changes.mtvCost = { from: oldState.mtvCost, to: updatedVehicle.mtvCost };
    if (updatedVehicle.maintenanceCost !== oldState.maintenanceCost) changes.maintenanceCost = { from: oldState.maintenanceCost, to: updatedVehicle.maintenanceCost };
    if (updatedVehicle.fuelCost !== oldState.fuelCost) changes.fuelCost = { from: oldState.fuelCost, to: updatedVehicle.fuelCost };
    if (updatedVehicle.tireCost !== oldState.tireCost) changes.tireCost = { from: oldState.tireCost, to: updatedVehicle.tireCost };
    if (updatedVehicle.extraMaintenance !== oldState.extraMaintenance) changes.extraMaintenance = { from: oldState.extraMaintenance, to: updatedVehicle.extraMaintenance };
    if (updatedVehicle.extraMaintenanceDesc !== oldState.extraMaintenanceDesc) changes.extraMaintenanceDesc = { from: oldState.extraMaintenanceDesc, to: updatedVehicle.extraMaintenanceDesc };
    if (updatedVehicle.otherCost !== oldState.otherCost) changes.otherCost = { from: oldState.otherCost, to: updatedVehicle.otherCost };
    if (updatedVehicle.otherCostDesc !== oldState.otherCostDesc) changes.otherCostDesc = { from: oldState.otherCostDesc, to: updatedVehicle.otherCostDesc };
    if (updatedVehicle.status !== oldState.status) changes.status = { from: oldState.status, to: updatedVehicle.status };
    if (updatedVehicle.statusNote !== oldState.statusNote) changes.statusNote = { from: oldState.statusNote, to: updatedVehicle.statusNote };
    if (updatedVehicle.ownerName !== oldState.ownerName) changes.ownerName = { from: oldState.ownerName, to: updatedVehicle.ownerName };
    if (updatedVehicle.isOzmal !== oldState.isOzmal) changes.isOzmal = { from: oldState.isOzmal, to: updatedVehicle.isOzmal };
    if (updatedVehicle.km !== oldState.km) changes.km = { from: oldState.km, to: updatedVehicle.km };
    if (updatedVehicle.insuranceStartDate !== oldState.insuranceStartDate) changes.insuranceStartDate = { from: oldState.insuranceStartDate, to: updatedVehicle.insuranceStartDate };
    if (updatedVehicle.vin !== oldState.vin) changes.vin = { from: oldState.vin, to: updatedVehicle.vin };
    logActivity(req, 'update', 'vehicle', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updatedVehicle.plate} plakalı araç güncellendi`, { changes });
    res.json({ success: true, data: updatedVehicle });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araç güncellenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const deleteVehicle = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockVehicles.findIndex((v: Vehicle) => v.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan araç bulunamadı`
      });
      return;
    }

    // Check for active rentals
    const activeRentals = mockRentals.filter((r: any) => r.vehicleId === id && r.status === 'AKTİF');
    if (activeRentals.length > 0) {
      res.status(409).json({
        success: false,
        message: `Bu araç için ${activeRentals.length} adet aktif kiralama bulunuyor. Önce kiralamaları kapatın.`
      });
      return;
    }

    // Check for active tours
    const activeTours = mockTours.filter((t: any) => t.vehicleId === id && t.status === 'AKTİF');
    if (activeTours.length > 0) {
      res.status(409).json({
        success: false,
        message: `Bu araç için ${activeTours.length} adet aktif tur bulunuyor. Önce turları kapatın.`
      });
      return;
    }

    const deletedVehicle = mockVehicles[index];
    mockVehicles.splice(index, 1);
    saveVehicles();

    // Cascade delete: remove all maintenance logs for this vehicle
    const logsToRemove = mockMaintenanceLogs.filter((l: any) => l.vehicleId === id);
    if (logsToRemove.length > 0) {
      logsToRemove.forEach((l: any) => {
        const logIdx = mockMaintenanceLogs.indexOf(l);
        if (logIdx !== -1) mockMaintenanceLogs.splice(logIdx, 1);
      });
      saveMaintenanceLogs();
    }

    logActivity(req, 'delete', 'vehicle', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deletedVehicle.plate} plakalı araç silindi`, { deleted: { plate: deletedVehicle.plate, brand: deletedVehicle.brand, model: deletedVehicle.model } });
    res.json({ success: true, message: 'Araç silindi' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araç silinirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};