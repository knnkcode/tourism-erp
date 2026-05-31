import { Request, Response } from 'express';
import { mockTours, mockTourParticipants, mockRentals, mockGuests, saveTrips, saveTourParticipants, Tour } from '../data/mockData';
import type { TourParticipant, Rental, MasterGuest } from '../types';
import { recalculateVehicleStatuses } from './vehicleController';
import { logActivity } from '../data/activityLog';

function datesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  if (!startA || !endA || !startB || !endB) return false;
  return startA <= endB && endA >= startB;
}

export const getTours = (req: Request, res: Response): void => {
  res.json(mockTours);
};

export const getTourParticipants = (req: Request, res: Response): void => {
  const tourId = parseInt(req.params.tourId as string);
  const participants = mockTourParticipants.filter((p: TourParticipant) => p.tourId === tourId);
  res.json(participants);
};

export const addTour = (req: Request, res: Response): void => {
  const { tourName, vehicleId, vehiclePlate, driverId, driverName, customerName, startDate, endDate, salePrice, cost, status, tourProgramId, guestId, participantIds } = req.body;
  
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
  };

  // Check customer overlap with active rentals
  if (guestId) {
    const overlappingRentals = mockRentals.filter((r: Rental) => {
      if (r.status !== 'AKTİF') return false;
      const guestMatch = r.idNumber && mockGuests.some((g: MasterGuest) =>
        g.id === Number(guestId) && g.passportNo === r.idNumber
      );
      return guestMatch && datesOverlap(r.startDate, r.endDate, startDate, endDate);
    });
    if (overlappingRentals.length > 0) {
      res.status(409).json({
        success: false,
        message: `Bu müşterinin ${overlappingRentals[0].startDate} - ${overlappingRentals[0].endDate} tarihlerinde aktif bir kiralama kaydı bulunuyor. Aynı müşteri aynı günlerde hem turda hem kiralık araçta olamaz!`
      });
      return;
    }
  }
  
  mockTours.push(newTour);
  saveTrips();
  recalculateVehicleStatuses();

  if (participantIds && Array.isArray(participantIds) && participantIds.length > 0) {
    const maxPId = mockTourParticipants.length > 0 ? Math.max(...mockTourParticipants.map((p: TourParticipant) => p.id)) : 0;
    participantIds.forEach((customerId: number, idx: number) => {
      const newParticipant: TourParticipant = {
        id: maxPId + 1 + idx,
        tourId: newTour.id,
        customerId: Number(customerId),
        role: idx === 0 ? 'main' : 'companion',
        createdAt: new Date().toISOString()
      };
      mockTourParticipants.push(newParticipant);
    });
    saveTourParticipants();
  }

  logActivity(req, 'create', 'tour', newTour.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newTour.tourName} turu eklendi`, { created: { tourName: newTour.tourName, vehiclePlate: newTour.vehiclePlate, customerName: newTour.customerName } });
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
    
    const { tourName, vehicleId, vehiclePlate, driverId, driverName, customerName, startDate, endDate, salePrice, cost, status, tourProgramId, guestId, participantIds } = req.body;
    
    // Check customer overlap with active rentals on update
    const newGuestId = guestId !== undefined ? Number(guestId) : mockTours[index].guestId;
    const newStartDate = startDate || mockTours[index].startDate;
    const newEndDate = endDate || mockTours[index].endDate;
    if (newGuestId) {
      const overlappingRentals = mockRentals.filter((r: Rental) => {
        if (r.status !== 'AKTİF') return false;
        const guestMatch = r.idNumber && mockGuests.some((g: MasterGuest) =>
          g.id === newGuestId && g.passportNo === r.idNumber
        );
        return guestMatch && datesOverlap(r.startDate, r.endDate, newStartDate, newEndDate);
      });
      if (overlappingRentals.length > 0) {
        res.status(409).json({
          success: false,
          message: `Bu müşterinin ${overlappingRentals[0].startDate} - ${overlappingRentals[0].endDate} tarihlerinde aktif bir kiralama kaydı bulunuyor. Aynı müşteri aynı günlerde hem turda hem kiralık araçta olamaz!`
        });
        return;
      }
    }

    const oldState = {
      tourName: mockTours[index].tourName,
      vehiclePlate: mockTours[index].vehiclePlate,
      driverId: mockTours[index].driverId,
      driverName: mockTours[index].driverName,
      customerName: mockTours[index].customerName,
      startDate: mockTours[index].startDate,
      endDate: mockTours[index].endDate,
      salePrice: mockTours[index].salePrice,
      cost: mockTours[index].cost,
      status: mockTours[index].status,
    };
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
    };
    
    mockTours[index] = updatedTour;
    saveTrips();
    recalculateVehicleStatuses();

    if (participantIds && Array.isArray(participantIds)) {
      const remaining = mockTourParticipants.filter((p: TourParticipant) => p.tourId !== id);
      mockTourParticipants.length = 0;
      mockTourParticipants.push(...remaining);
      const maxPId = mockTourParticipants.length > 0 ? Math.max(...mockTourParticipants.map((p: TourParticipant) => p.id)) : 0;
      participantIds.forEach((customerId: number, idx: number) => {
        const newParticipant: TourParticipant = {
          id: maxPId + 1 + idx,
          tourId: id,
          customerId: Number(customerId),
          role: idx === 0 ? 'main' : 'companion',
          createdAt: new Date().toISOString()
        };
        mockTourParticipants.push(newParticipant);
      });
      saveTourParticipants();
    }

    const changes: Record<string, { from: any; to: any }> = {};
    if (updatedTour.tourName !== oldState.tourName) changes.tourName = { from: oldState.tourName, to: updatedTour.tourName };
    if (updatedTour.vehiclePlate !== oldState.vehiclePlate) changes.vehiclePlate = { from: oldState.vehiclePlate, to: updatedTour.vehiclePlate };
    if (updatedTour.driverId !== oldState.driverId) changes.driverId = { from: oldState.driverId, to: updatedTour.driverId };
    if (updatedTour.driverName !== oldState.driverName) changes.driverName = { from: oldState.driverName, to: updatedTour.driverName };
    if (updatedTour.customerName !== oldState.customerName) changes.customerName = { from: oldState.customerName, to: updatedTour.customerName };
    if (updatedTour.startDate !== oldState.startDate) changes.startDate = { from: oldState.startDate, to: updatedTour.startDate };
    if (updatedTour.endDate !== oldState.endDate) changes.endDate = { from: oldState.endDate, to: updatedTour.endDate };
    if (updatedTour.salePrice !== oldState.salePrice) changes.salePrice = { from: oldState.salePrice, to: updatedTour.salePrice };
    if (updatedTour.cost !== oldState.cost) changes.cost = { from: oldState.cost, to: updatedTour.cost };
    if (updatedTour.status !== oldState.status) changes.status = { from: oldState.status, to: updatedTour.status };
    logActivity(req, 'update', 'tour', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updatedTour.tourName} turu güncellendi`, { changes });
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
    
    const deletedTour = mockTours[index];
    mockTours.splice(index, 1);
    saveTrips();
    recalculateVehicleStatuses();
    logActivity(req, 'delete', 'tour', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deletedTour.tourName} turu silindi`, { deleted: { tourName: deletedTour.tourName, vehiclePlate: deletedTour.vehiclePlate, customerName: deletedTour.customerName } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Tur silinirken hata oluştu' });
  }
};
