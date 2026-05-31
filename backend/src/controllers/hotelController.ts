import { Request, Response } from 'express';
import { mockHotelReservations, saveHotels } from '../data/mockData';
import type { HotelReservation } from '../types';
import { logActivity } from '../data/activityLog';

export const getAllHotels = (req: Request, res: Response): void => {
  try {
    res.json({
      success: true,
      data: mockHotelReservations,
      total: mockHotelReservations.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Oteller getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const getHotelById = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const hotel = mockHotelReservations.find((h: HotelReservation) => h.id === id);

    if (!hotel) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan otel bulunamadı`
      });
      return;
    }

    res.json({
      success: true,
      data: hotel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Otel getirilirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const addHotel = (req: Request, res: Response): void => {
  const { hotelName, customerName, checkInDate, checkOutDate, nights, salePrice, supplyCost, commission, netProfit, status } = req.body;
  
  const maxId = mockHotelReservations.length > 0 ? Math.max(...mockHotelReservations.map((h: HotelReservation) => h.id)) : 0;
  const today = new Date();
  const refNo = `HOT${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}${String(maxId + 1).padStart(3, '0')}`;
  
  const newHotel: HotelReservation = {
    id: maxId + 1,
    referenceNo: refNo,
    hotelName: hotelName || '',
    customerName: customerName || '',
    checkInDate: checkInDate || '',
    checkOutDate: checkOutDate || '',
    nights: nights || 0,
    salePrice: salePrice || 0,
    supplyCost: supplyCost || 0,
    commission: commission || 0,
    netProfit: netProfit || 0,
    status: status || 'BEKLEMEDE'
  };
  
  mockHotelReservations.push(newHotel);
  saveHotels();
  console.log('Hotel added:', newHotel);
  logActivity(req, 'create', 'hotel', newHotel.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newHotel.hotelName} oteli eklendi`, { created: { hotelName: newHotel.hotelName, customerName: newHotel.customerName, referenceNo: newHotel.referenceNo } });
  res.json({ success: true, data: newHotel });
};

export const updateHotel = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockHotelReservations.findIndex((h: HotelReservation) => h.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan otel bulunamadı`
      });
      return;
    }
    
    const oldState = {
      hotelName: mockHotelReservations[index].hotelName,
      customerName: mockHotelReservations[index].customerName,
      checkInDate: mockHotelReservations[index].checkInDate,
      checkOutDate: mockHotelReservations[index].checkOutDate,
      nights: mockHotelReservations[index].nights,
      salePrice: mockHotelReservations[index].salePrice,
      supplyCost: mockHotelReservations[index].supplyCost,
      commission: mockHotelReservations[index].commission,
      netProfit: mockHotelReservations[index].netProfit,
      status: mockHotelReservations[index].status
    };
    const updatedHotel = { 
      ...mockHotelReservations[index],
      hotelName: req.body.hotelName || mockHotelReservations[index].hotelName,
      customerName: req.body.customerName || mockHotelReservations[index].customerName,
      checkInDate: req.body.checkInDate || mockHotelReservations[index].checkInDate,
      checkOutDate: req.body.checkOutDate || mockHotelReservations[index].checkOutDate,
      nights: req.body.nights || mockHotelReservations[index].nights,
      salePrice: Number(req.body.salePrice) || 0,
      supplyCost: Number(req.body.supplyCost) || 0,
      commission: Number(req.body.commission) || 0,
      netProfit: Number(req.body.netProfit) || 0,
      status: req.body.status || mockHotelReservations[index].status
    };
    
    mockHotelReservations[index] = updatedHotel;
    saveHotels();
    const changes: Record<string, { from: any; to: any }> = {};
    if (updatedHotel.hotelName !== oldState.hotelName) changes.hotelName = { from: oldState.hotelName, to: updatedHotel.hotelName };
    if (updatedHotel.customerName !== oldState.customerName) changes.customerName = { from: oldState.customerName, to: updatedHotel.customerName };
    if (updatedHotel.checkInDate !== oldState.checkInDate) changes.checkInDate = { from: oldState.checkInDate, to: updatedHotel.checkInDate };
    if (updatedHotel.checkOutDate !== oldState.checkOutDate) changes.checkOutDate = { from: oldState.checkOutDate, to: updatedHotel.checkOutDate };
    if (updatedHotel.nights !== oldState.nights) changes.nights = { from: oldState.nights, to: updatedHotel.nights };
    if (updatedHotel.salePrice !== oldState.salePrice) changes.salePrice = { from: oldState.salePrice, to: updatedHotel.salePrice };
    if (updatedHotel.supplyCost !== oldState.supplyCost) changes.supplyCost = { from: oldState.supplyCost, to: updatedHotel.supplyCost };
    if (updatedHotel.commission !== oldState.commission) changes.commission = { from: oldState.commission, to: updatedHotel.commission };
    if (updatedHotel.netProfit !== oldState.netProfit) changes.netProfit = { from: oldState.netProfit, to: updatedHotel.netProfit };
    if (updatedHotel.status !== oldState.status) changes.status = { from: oldState.status, to: updatedHotel.status };
    logActivity(req, 'update', 'hotel', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updatedHotel.hotelName} oteli güncellendi`, { changes });
    res.json({ success: true, data: updatedHotel });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Otel güncellenirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};

export const deleteHotel = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockHotelReservations.findIndex((h: HotelReservation) => h.id === id);
    
    if (index === -1) {
      res.status(404).json({
        success: false,
        message: `ID ${id} olan otel bulunamadı`
      });
      return;
    }
    
    const deletedHotel = mockHotelReservations[index];
    mockHotelReservations.splice(index, 1);
    saveHotels();
    logActivity(req, 'delete', 'hotel', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deletedHotel.hotelName} oteli silindi`, { deleted: { hotelName: deletedHotel.hotelName, customerName: deletedHotel.customerName, referenceNo: deletedHotel.referenceNo } });
    res.json({ success: true, message: 'Otel silindi' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Otel silinirken hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};
