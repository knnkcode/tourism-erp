import { Request, Response } from 'express';
import { mockRentals, mockVehicles, saveRentals, saveVehicles } from '../data/mockData';
import type { Rental } from '../types';

let nextId = mockRentals.length > 0 ? Math.max(...mockRentals.map((r: Rental) => r.id)) + 1 : 1;

export const getAllRentals = (req: Request, res: Response): void => {
  try {
    res.json({
      success: true,
      data: mockRentals,
      total: mockRentals.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kiralamalar getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getRentalById = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const rental = mockRentals.find((r: Rental) => r.id === id);

    if (!rental) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan kiralama bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: rental
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kiralama getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const addRental = (req: Request, res: Response): void => {
  try {
    const newRental: Rental = {
      id: nextId++,
      referenceNo: `KİRALAMA-${String(mockRentals.length + 1).padStart(4, '0')}`,
      customerName: req.body.customerName || '',
      idNumber: req.body.idNumber || '',
      phone: req.body.phone || '',
      email: req.body.email || '',
      vehicleId: req.body.vehicleId || 0,
      vehiclePlate: req.body.vehiclePlate || '',
      vehicleInfo: req.body.vehicleInfo || '',
      driverId: req.body.driverId || undefined,
      startDate: req.body.startDate || '',
      endDate: req.body.endDate || '',
      dailyPrice: req.body.dailyPrice || 0,
      totalPrice: req.body.totalPrice || 0,
      totalCost: req.body.totalCost || 0,
      netProfit: (req.body.totalPrice || 0) - (req.body.totalCost || 0),
      status: req.body.status || 'BEKLEMEDE',
      notes: req.body.notes || ''
    };

    mockRentals.push(newRental);
    saveRentals();

    const vehicleIndex = mockVehicles.findIndex((v: any) => v.id === newRental.vehicleId);
    if (vehicleIndex !== -1 && newRental.status === 'AKTİF') {
      mockVehicles[vehicleIndex].status = 'KİRALI';
      saveVehicles();
    }

    res.status(201).json({
      success: true,
      data: newRental
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kiralama eklenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const updateRental = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockRentals.findIndex((r: Rental) => r.id === id);

    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan kiralama bulunamadı`
      });
      return;
    }

    const oldStatus = mockRentals[index].status;
    mockRentals[index] = {
      ...mockRentals[index],
      ...req.body,
      id,
      netProfit: (req.body.totalPrice || mockRentals[index].totalPrice || 0) - (req.body.totalCost || mockRentals[index].totalCost || 0)
    };
    saveRentals();

    const vehicleIdx = mockVehicles.findIndex((v: any) => v.id === mockRentals[index].vehicleId);
    if (vehicleIdx !== -1) {
      const newStatus = mockRentals[index].status;
      if (oldStatus !== newStatus) {
        if (newStatus === 'AKTİF') {
          mockVehicles[vehicleIdx].status = 'KİRALI';
        } else if (newStatus === 'TAMAMLANAN' || newStatus === 'İPTAL') {
          mockVehicles[vehicleIdx].status = 'MÜSAİT';
        }
        saveVehicles();
      }
    }

    res.json({
      success: true,
      data: mockRentals[index]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kiralama güncellenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const deleteRental = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockRentals.findIndex((r: Rental) => r.id === id);

    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan kiralama bulunamadı`
      });
      return;
    }

    const deleted = mockRentals[index];
    mockRentals.splice(index, 1);
    saveRentals();

    const vehicleIndex = mockVehicles.findIndex((v: any) => v.id === deleted.vehicleId);
    if (vehicleIndex !== -1) {
      mockVehicles[vehicleIndex].status = 'MÜSAİT';
      saveVehicles();
    }

    res.json({
      success: true,
      message: 'Kiralama başarıyla silindi'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kiralama silinirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getRentalsByStatus = (req: Request, res: Response): void => {
  try {
    const status = req.params.status;
    const rentals = mockRentals.filter((r: Rental) => r.status === status);

    if (rentals.length === 0) {
      res.status(404).json({
        success: false,
        message: `${status} statüsünde kiralama bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: rentals,
      total: mockRentals.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kiralamalar filtrelenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const calculateRentalProfit = (req: Request, res: Response): void => {
  try {
    const profitAnalysis = mockRentals.map((rental: Rental) => ({
      id: rental.id,
      referenceNo: rental.referenceNo,
      customerName: rental.customerName,
      days: rental.rentalDays,
      salePrice: rental.totalPrice,
      totalCost: rental.totalCost,
      netProfit: (rental.totalPrice || 0) - (rental.totalCost || 0),
      profitMargin: (((rental.totalPrice || 0) - (rental.totalCost || 0)) / (rental.totalPrice || 1) * 100).toFixed(2) + '%',
      status: rental.status
    }));

    const totalRevenue = mockRentals.reduce((sum: number, r: Rental) => sum + (r.totalPrice || 0), 0);
    const totalCost = mockRentals.reduce((sum: number, r: Rental) => sum + (r.totalCost || 0), 0);
    const totalProfit = totalRevenue - totalCost;
    const avgProfitMargin = (totalProfit / (totalRevenue || 1) * 100).toFixed(2);

    res.json({
      success: true,
      data: {
        rentals: profitAnalysis,
        summary: {
          totalRentals: mockRentals.length,
          totalRevenue: totalRevenue,
          totalCost: totalCost,
          totalProfit: totalProfit,
          averageProfitMargin: avgProfitMargin + '%'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Kâr/zarar hesaplanırken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getRentalStatistics = (req: Request, res: Response): void => {
  try {
    const completed = mockRentals.filter((r: Rental) => r.status === 'TAMAMLANAN');
    const pending = mockRentals.filter((r: Rental) => r.status === 'BEKLEMEDE' || r.status === 'AKTİF');
    const cancelled = mockRentals.filter((r: Rental) => r.status === 'İPTAL');

    const totalRevenue = mockRentals.reduce((sum: number, r: Rental) => sum + (r.totalPrice || 0), 0);
    const totalProfit = mockRentals.reduce((sum: number, r: Rental) => sum + (r.netProfit || 0), 0);
    const avgDays = mockRentals.length > 0 
      ? mockRentals.reduce((sum: number, r: Rental) => sum + (r.rentalDays || 0), 0) / mockRentals.length 
      : 0;

    const stats = {
      total: mockRentals.length,
      byStatus: {
        completed: completed.length,
        pending: pending.length,
        cancelled: cancelled.length
      },
      financial: {
        totalRevenue: totalRevenue,
        totalProfit: totalProfit,
        averageProfit: mockRentals.length > 0 ? Math.round(totalProfit / mockRentals.length) : 0,
        averageDays: Math.round(avgDays * 100) / 100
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