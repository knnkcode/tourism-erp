import { Request, Response } from 'express';
import { mockInternationalTours, saveInternationalTours } from '../data/mockData';
import type { InternationalTour } from '../types';

export const getAllInternationalTours = (req: Request, res: Response): void => {
  try {
    res.json({
      success: true,
      data: mockInternationalTours,
      total: mockInternationalTours.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Turlar getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getInternationalTourById = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const tour = mockInternationalTours.find((t: InternationalTour) => t.id === id);

    if (!tour) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan tur bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: tour
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Tur getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const addInternationalTour = (req: Request, res: Response): void => {
  const { tourName, customerName, salePrice, supplyCost, commissionRate, commissionFixed, startDate, endDate, status } = req.body;
  
  const maxId = mockInternationalTours.length > 0 ? Math.max(...mockInternationalTours.map((t: InternationalTour) => t.id)) : 0;
  const today = new Date();
  const refNo = `INT${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}${String(maxId + 1).padStart(3, '0')}`;
  
  const sale = Number(salePrice) || 0;
  const supply = Number(supplyCost) || 0;
  const commRate = Number(commissionRate) || 0;
  const commFixed = Number(commissionFixed) || 0;
  const commission = sale * (commRate / 100) + commFixed;
  const netProfit = sale - supply - commission;

  const newTour: InternationalTour = {
    id: maxId + 1,
    referenceNo: refNo,
    tourName: tourName || '',
    customerName: customerName || '',
    salePrice: sale,
    supplyCost: supply,
    commissionRate: commRate,
    commissionFixed: commFixed,
    commission: commission,
    netProfit: netProfit,
    startDate: startDate || '',
    endDate: endDate || '',
    status: status || 'BEKLEMEDE'
  };
  
  mockInternationalTours.push(newTour);
  saveInternationalTours();
  res.json({ success: true, data: newTour });
};

export const updateInternationalTour = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockInternationalTours.findIndex((t: InternationalTour) => t.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan tur bulunamadı`
      });
      return;
    }

    const sale = Number(req.body.salePrice) || 0;
    const supply = Number(req.body.supplyCost) || 0;
    const commRate = Number(req.body.commissionRate) || 0;
    const commFixed = Number(req.body.commissionFixed) || 0;
    const commission = sale * (commRate / 100) + commFixed;
    const netProfit = sale - supply - commission;
    
    const updatedTour = { 
      ...mockInternationalTours[index],
      tourName: req.body.tourName || mockInternationalTours[index].tourName,
      customerName: req.body.customerName || mockInternationalTours[index].customerName,
      salePrice: sale,
      supplyCost: supply,
      commissionRate: commRate,
      commissionFixed: commFixed,
      commission: commission,
      netProfit: netProfit,
      startDate: req.body.startDate || mockInternationalTours[index].startDate,
      endDate: req.body.endDate || mockInternationalTours[index].endDate,
      status: req.body.status || mockInternationalTours[index].status
    };
    
    mockInternationalTours[index] = updatedTour;
    saveInternationalTours();
    res.json({ success: true, data: updatedTour });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Tur güncellenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const deleteInternationalTour = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockInternationalTours.findIndex((t: InternationalTour) => t.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan tur bulunamadı`
      });
      return;
    }
    
    mockInternationalTours.splice(index, 1);
    saveInternationalTours();
    res.json({ success: true, message: 'Tur silindi' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Tur silinirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};
