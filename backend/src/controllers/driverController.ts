import { Request, Response } from 'express';
import { mockDrivers, mockVehicles, saveDrivers } from '../data/mockData';
import type { Driver } from '../types';

export const getAllDrivers = (req: Request, res: Response): void => {
  try {
    res.json({
      success: true,
      data: mockDrivers,
      total: mockDrivers.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Şoförler getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getDriverById = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
      const driver = mockDrivers.find((d: Driver) => d.id === id);

    if (!driver) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan şoför bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Şoför getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getDriversBySalaryType = (req: Request, res: Response): void => {
  try {
    const salaryType = req.params.salaryType;
    const drivers = mockDrivers.filter((d: Driver) => d.salaryType === salaryType);

    if (drivers.length === 0) {
      res.status(404).json({
        success: false,
        message: `${salaryType} maaş tipinde şoför bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: drivers,
      total: drivers.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Şoförler filtrelenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const calculateDriverCost = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const days = parseInt(req.params.days as string);
    const driver = mockDrivers.find((d: Driver) => d.id === id);

    if (!driver) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan şoför bulunamadı`
      });
      return;
    }

    let dailyCost = 0;
    
    if (driver.salaryType === 'sabit') {
      dailyCost = driver.monthlySalary / 30;
    } else {
      dailyCost = driver.dailyWage;
    }

    const totalCostForDays = dailyCost * days;
    const totalWithBonus = totalCostForDays + driver.bonus;

    res.json({
      success: true,
      data: {
        driverId: driver.id,
        driverName: driver.name,
        days: days,
        salaryType: driver.salaryType,
        dailyCost: Math.round(dailyCost),
        totalCostForDays: Math.round(totalCostForDays),
        bonus: driver.bonus,
        totalWithBonus: Math.round(totalWithBonus)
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

export const getDriverStatistics = (req: Request, res: Response): void => {
  try {
    const fixedSalaryDrivers = mockDrivers.filter((d: Driver) => d.salaryType === 'sabit');
    const dailyWageDrivers = mockDrivers.filter((d: Driver) => d.salaryType === 'is_basi');

    const totalFixedSalary = fixedSalaryDrivers.reduce((sum: number, d: Driver) => sum + d.monthlySalary, 0);
    const averageBonus = mockDrivers.reduce((sum: number, d: Driver) => sum + d.bonus, 0) / mockDrivers.length;

    const highestPaidDriver = fixedSalaryDrivers.length > 0 
      ? fixedSalaryDrivers.reduce((max: Driver, d: Driver) => d.monthlySalary > max.monthlySalary ? d : max)
      : null;

    const stats = {
      total: mockDrivers.length,
      byType: {
        sabit: fixedSalaryDrivers.length,
        is_basi: dailyWageDrivers.length
      },
      salaryInfo: {
        totalMonthlyFixedSalary: totalFixedSalary,
        averageBonus: Math.round(averageBonus),
        highestPaidDriver: highestPaidDriver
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

export const addDriver = (req: Request, res: Response): void => {
  try {
    const { name, phone, photo } = req.body;
    
    if (!name || !phone) {
      res.status(400).json({
        success: false,
        message: 'İsim ve telefon numarası zorunludur'
      });
      return;
    }
    
    const maxId = mockDrivers.length > 0 ? Math.max(...mockDrivers.map((d: Driver) => d.id)) : 0;
    
    const newDriver: Driver = {
      id: maxId + 1,
      name: name || '',
      phone: phone || '',
      licenseNo: '',
      photo: photo || '',
      salaryType: 'sabit',
      monthlySalary: 0,
      dailyWage: 0,
      bonus: 0,
      status: 'aktif'
    };
    
    mockDrivers.push(newDriver);
    saveDrivers();
    console.log('Driver added:', newDriver);
    res.json({ success: true, data: newDriver });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Şoför eklenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const updateDriver = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockDrivers.findIndex((d: Driver) => d.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan şoför bulunamadı`
      });
      return;
    }
    
    const updatedDriver = { 
      ...mockDrivers[index],
      name: req.body.name || mockDrivers[index].name,
      phone: req.body.phone || mockDrivers[index].phone,
      photo: req.body.photo !== undefined ? req.body.photo : mockDrivers[index].photo
    };
    
    mockDrivers[index] = updatedDriver;
    saveDrivers();
    res.json({ success: true, data: updatedDriver });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Şoför güncellenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const deleteDriver = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockDrivers.findIndex((d: Driver) => d.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan şoför bulunamadı`
      });
      return;
    }
    
    // Şoföre ait araçlardan şoför bilgisini kaldır
    let updatedCount = 0;
    mockVehicles.forEach((vehicle: any) => {
      if (vehicle.driverId === id || Number(vehicle.driverId) === id) {
        vehicle.driverId = undefined;
        vehicle.driverName = '';
        updatedCount++;
      }
    });
    console.log(`Şoför ${id} silindi, ${updatedCount} araç güncellendi`);
    
    mockDrivers.splice(index, 1);
    saveDrivers();
    res.json({ success: true, message: 'Şoför silindi', vehicles: mockVehicles });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Şoför silinirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};