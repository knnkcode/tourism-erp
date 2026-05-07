import { Request, Response } from 'express';
import { mockTours, saveTrips, Tour } from '../data/mockData';

export const getTours = (req: Request, res: Response): void => {
  res.json(mockTours);
};

export const addTour = (req: Request, res: Response): void => {
  const { tourName, vehicleId, vehiclePlate, driverId, driverName, customerName, startDate, endDate, salePrice, cost, status, tourProgramId, guestId, companionIds } = req.body;
  
  const maxId = mockTours.length > 0 ? Math.max(...mockTours.map((t: Tour) => t.id)) : 0;
  
  const newTour: Tour = {
    id: maxId + 1,
    tourName: tourName || '',
    vehicleId: vehicleId || 0,
    vehiclePlate: vehiclePlate || '',
    driverId: driverId || null,
    driverName: driverName || '',
    customerName: customerName || '',
    startDate: startDate || '',
    endDate: endDate || '',
    salePrice: Number(salePrice) || 0,
    cost: Number(cost) || 0,
    profit: (Number(salePrice) || 0) - (Number(cost) || 0),
    status: status || 'AKTİF',
    createdAt: new Date().toISOString(),
    tourProgramId: tourProgramId ? Number(tourProgramId) : undefined,
    guestId: guestId ? Number(guestId) : undefined,
    companionIds: companionIds || undefined
  };
  
  mockTours.push(newTour);
  saveTrips();
  res.json({ success: true, data: newTour });
};

export const updateTour = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockTours.findIndex((t: Tour) => t.id === id);
    
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Tur bulunamadı' });
      return;
    }
    
    const { tourName, vehicleId, vehiclePlate, driverId, driverName, customerName, startDate, endDate, salePrice, cost, status, tourProgramId, guestId, companionIds } = req.body;
    
    const updatedTour: Tour = {
      ...mockTours[index],
      tourName: tourName || mockTours[index].tourName,
      vehicleId: vehicleId || mockTours[index].vehicleId,
      vehiclePlate: vehiclePlate || mockTours[index].vehiclePlate,
      driverId: driverId !== undefined ? driverId : mockTours[index].driverId,
      driverName: driverName || mockTours[index].driverName,
      customerName: customerName || mockTours[index].customerName,
      startDate: startDate || mockTours[index].startDate,
      endDate: endDate || mockTours[index].endDate,
      salePrice: Number(salePrice) || mockTours[index].salePrice,
      cost: Number(cost) || mockTours[index].cost,
      profit: (Number(salePrice) || mockTours[index].salePrice) - (Number(cost) || mockTours[index].cost),
      status: status || mockTours[index].status,
      tourProgramId: tourProgramId !== undefined ? Number(tourProgramId) : mockTours[index].tourProgramId,
      guestId: guestId !== undefined ? Number(guestId) : mockTours[index].guestId,
      companionIds: companionIds !== undefined ? companionIds : mockTours[index].companionIds
    };
    
    mockTours[index] = updatedTour;
    saveTrips();
    res.json({ success: true, data: updatedTour });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Tur güncellenirken hata oluştu' });
  }
};

export const deleteTour = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockTours.findIndex((t: Tour) => t.id === id);
    
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Tur bulunamadı' });
      return;
    }
    
    mockTours.splice(index, 1);
    saveTrips();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Tur silinirken hata oluştu' });
  }
};
