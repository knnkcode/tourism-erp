import { Request, Response } from 'express';
import { mockVehicles, mockDrivers, saveVehicles } from '../data/mockData';
import type { Vehicle } from '../types';

export const getAllVehicles = (req: Request, res: Response): void => {
  try {
    res.json({
      success: true,
      data: mockVehicles,
      total: mockVehicles.length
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
        BAKIMDA: mockVehicles.filter((v: Vehicle) => v.status === 'BAKIMDA').length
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
  const { plate, brand, model, segment, fuelType, year, status, insuranceCost, cascoCost, mtvCost, maintenanceCost, ownerName, driverName, driverId, isOzmal, km, insuranceStartDate, vin } = req.body;
  
  const newVehicle: Vehicle = {
    id: mockVehicles.length + 1,
    plate: plate || '',
    brand: brand || '',
    model: model || '',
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
    vin: vin || ''
  };
  
  mockVehicles.push(newVehicle);
  saveVehicles();
  res.json({ success: true, data: newVehicle });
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
    
    console.log('=== UPDATE VEHICLE CALLED ===');
    const currentVehicle = mockVehicles[index];
    const { updatedAt, editingExpenseIndex, ownerName, driverName, driverId, isOzmal, km, history, ...expenseData } = req.body;
    console.log('Body driverId:', driverId);
    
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
      driverId: driverId !== undefined ? driverId : currentVehicle.driverId,
      driverName: newDriverName,
      insuranceCost: Number(req.body.insuranceCost) || 0,
      cascoCost: Number(req.body.cascoCost) || 0,
      mtvCost: Number(req.body.mtvCost) || 0,
      maintenanceCost: Number(req.body.maintenanceCost) || 0,
      fuelCost: Number(req.body.fuelCost) || 0,
      tireCost: Number(req.body.tireCost) || 0,
      extraMaintenance: Number(req.body.extraMaintenance) || 0,
      extraMaintenanceDesc: req.body.extraMaintenanceDesc || '',
      otherCost: Number(req.body.otherCost) || 0,
      otherCostDesc: req.body.otherCostDesc || '',
      status: req.body.status || 'MÜSAİT',
      ownerName: req.body.ownerName || '',
      isOzmal: req.body.isOzmal !== undefined ? req.body.isOzmal : currentVehicle.isOzmal || '',
      km: Number(req.body.km) || 0,
      insuranceStartDate: req.body.insuranceStartDate || '',
      vin: req.body.vin || '',
      expenses: expenses
    };
    
    mockVehicles[index] = updatedVehicle;
    saveVehicles();
    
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
    
    mockVehicles.splice(index, 1);
    saveVehicles();
    res.json({ success: true, message: 'Araç silindi' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araç silinirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};