import { Request, Response } from 'express';
import { mockRentals, mockTours, mockVehicles, mockDrivers, mockHotelReservations, mockInternationalTours, mockGuests, mockTrips } from '../data/mockData';
import type { Rental, MasterGuest } from '../types';
import type { Tour } from '../data/mockData';

function inRange(date: string, startDate?: string, endDate?: string): boolean {
  if (!date) return false;
  if (startDate && date < startDate) return false;
  if (endDate && date > endDate) return false;
  return true;
}

export const getRevenueReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };

  const rentals = mockRentals.filter((r: Rental) => inRange(r.startDate, startDate, endDate));
  const tours = mockTours.filter((t: Tour) => inRange(t.startDate, startDate, endDate));
  const hotels = mockHotelReservations.filter((h: any) => inRange(h.checkInDate, startDate, endDate));
  const intTours = mockInternationalTours.filter((t: any) => inRange(t.startDate, startDate, endDate));

  const rentalRevenue = rentals.reduce((s: number, r: Rental) => s + (r.totalPrice || 0), 0);
  const tourRevenue = tours.reduce((s: number, t: Tour) => s + (t.salePrice || 0), 0);
  const hotelRevenue = hotels.reduce((s: number, h: any) => s + (h.salePrice || 0), 0);
  const intTourRevenue = intTours.reduce((s: number, t: any) => s + (t.salePrice || 0), 0);

  const rentalCost = rentals.reduce((s: number, r: Rental) => s + (r.totalCost || 0), 0);
  const tourCost = tours.reduce((s: number, t: Tour) => s + (t.cost || 0), 0);
  const hotelCost = hotels.reduce((s: number, h: any) => s + (h.supplyCost || 0) + (h.commission || 0), 0);
  const intTourCost = intTours.reduce((s: number, t: any) => s + (t.supplyCost || 0) + (t.commissionFixed || 0), 0);

  const totalRevenue = rentalRevenue + tourRevenue + hotelRevenue + intTourRevenue;
  const totalCost = rentalCost + tourCost + hotelCost + intTourCost;

  res.json({
    success: true,
    data: {
      summary: { totalRevenue, totalCost, netProfit: totalRevenue - totalCost },
      breakdown: {
        rentals: { count: rentals.length, revenue: rentalRevenue, cost: rentalCost, profit: rentalRevenue - rentalCost },
        tours: { count: tours.length, revenue: tourRevenue, cost: tourCost, profit: tourRevenue - tourCost },
        hotels: { count: hotels.length, revenue: hotelRevenue, cost: hotelCost, profit: hotelRevenue - hotelCost },
        internationalTours: { count: intTours.length, revenue: intTourRevenue, cost: intTourCost, profit: intTourRevenue - intTourCost },
      }
    }
  });
};

export const getRentalReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
  let data = [...mockRentals];
  if (startDate) data = data.filter((r: Rental) => r.startDate >= startDate);
  if (endDate) data = data.filter((r: Rental) => r.startDate <= endDate);
  res.json({ success: true, data });
};

export const getTourReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
  let data = [...mockTours];
  if (startDate) data = data.filter((t: Tour) => t.startDate >= startDate);
  if (endDate) data = data.filter((t: Tour) => t.startDate <= endDate);
  res.json({ success: true, data });
};

export const getVehicleReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
  let data = [...mockVehicles];
  if (startDate) data = data.filter((v: any) => inRange(v.createdAt, startDate, endDate));
  res.json({ success: true, data });
};

export const getDriverReport = (req: Request, res: Response): void => {
  res.json({ success: true, data: mockDrivers });
};

export const getHotelReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
  let data = [...mockHotelReservations];
  if (startDate) data = data.filter((h: any) => h.checkInDate >= startDate);
  if (endDate) data = data.filter((h: any) => h.checkInDate <= endDate);
  res.json({ success: true, data });
};

export const getInternationalTourReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
  let data = [...mockInternationalTours];
  if (startDate) data = data.filter((t: any) => t.startDate >= startDate);
  if (endDate) data = data.filter((t: any) => t.startDate <= endDate);
  res.json({ success: true, data });
};

export const getGuestReport = (req: Request, res: Response): void => {
  const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
  let data = [...mockGuests];
  if (startDate) data = data.filter((g: MasterGuest) => g.createdAt >= startDate);
  if (endDate) data = data.filter((g: MasterGuest) => g.createdAt <= endDate);
  res.json({ success: true, data });
};
