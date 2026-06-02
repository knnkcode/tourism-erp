import { Request, Response } from 'express';
import { mockRentals, mockVehicles, mockGuests, mockTours, saveRentals, saveVehicles, saveGuests } from '../data/mockData';
import type { Rental, MasterGuest } from '../types';
import type { Tour } from '../data/mockData';
import { logActivity } from '../data/activityLog';
import { getNextId, reseedCounter } from '../data/storage';

function datesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  if (!startA || !endA || !startB || !endB) return false;
  return startA <= endB && endA >= startB;
}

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

const validateTC = (tc: string): string | null => {
  if (!/^\d{11}$/.test(tc)) {
    return 'TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!';
  }
  if (tc[0] === '0') {
    return 'TC Kimlik numarasının ilk hanesi 0 olamaz!';
  }
  const d = tc.split('').map(Number);
  const oddSum = d[0] + d[2] + d[4] + d[6] + d[8];
  const evenSum = d[1] + d[3] + d[5] + d[7];
  const d10 = ((oddSum * 7 - evenSum) % 10 + 10) % 10;
  if (d10 !== d[9]) {
    return 'TC Kimlik numarası geçersiz! (10. hane doğrulaması başarısız)';
  }
  const sumFirst10 = d.slice(0, 10).reduce((a, b) => a + b, 0);
  const d11 = sumFirst10 % 10;
  if (d11 !== d[10]) {
    return 'TC Kimlik numarası geçersiz! (11. hane doğrulaması başarısız)';
  }
  return null;
};

export const addRental = (req: Request, res: Response): void => {
  try {
    const { idNumber, idType } = req.body;

    if (idNumber) {
      if (idType === 'tc') {
        const error = validateTC(idNumber);
        if (error) {
          res.status(400).json({ success: false, message: error });
          return;
        }
      }
    }

    const { country } = req.body;
    reseedCounter('rentalId', Math.max(...mockRentals.map((r: any) => r.id), 0));
    const newRental: Rental = {
      id: getNextId('rentalId'),
      referenceNo: `KİRALAMA-${String(mockRentals.length + 1).padStart(4, '0')}`,
      customerName: req.body.customerName || '',
      idNumber: idNumber || '',
      phone: (() => {
        const p = (req.body.phone || '').replace(/\D/g, '');
        return p ? `+${p.replace(/^05/, '905')}` : '';
      })(),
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

    // Check customer overlap with existing active rentals
    const overlappingRental = mockRentals.find((r: Rental) =>
      r.status === 'AKTİF' &&
      r.customerName.toUpperCase() === newRental.customerName.toUpperCase() &&
      (newRental.idNumber ? r.idNumber === newRental.idNumber : false) &&
      datesOverlap(r.startDate, r.endDate, newRental.startDate, newRental.endDate)
    );
    if (overlappingRental) {
      res.status(409).json({
        success: false,
        message: `Bu müşterinin ${overlappingRental.startDate} - ${overlappingRental.endDate} tarihlerinde "${overlappingRental.referenceNo}" referanslı aktif bir kiralama kaydı bulunuyor. Aynı müşteriye aynı günlerde birden fazla araç kiralanamaz!`
      });
      return;
    }

    mockRentals.push(newRental);
    saveRentals();

    const vehicleIndex = mockVehicles.findIndex((v: any) => v.id === newRental.vehicleId);
    if (vehicleIndex !== -1 && newRental.status === 'AKTİF') {
      mockVehicles[vehicleIndex].status = 'KİRALI';
      saveVehicles();
    }

    // Auto-save customer to guest directory
    if (newRental.customerName) {
      const exists = mockGuests.find((g: MasterGuest) =>
        g.name.toUpperCase() === newRental.customerName.toUpperCase() &&
        (newRental.idNumber ? g.passportNo === newRental.idNumber : false)
      );
      if (exists) {
        if (exists.source !== 'rent_a_car') {
          exists.source = 'rent_a_car';
          saveGuests();
        }
        // Check for overlapping active tours
        const overlappingTours = mockTours.filter((t: Tour) => {
          if (t.status !== 'AKTİF') return false;
          if (t.guestId !== exists.id) return false;
          return datesOverlap(t.startDate, t.endDate, newRental.startDate, newRental.endDate);
        });
        if (overlappingTours.length > 0) {
          mockRentals.pop();
          saveRentals();
          res.status(409).json({
            success: false,
            message: `Bu müşterinin ${overlappingTours[0].startDate} - ${overlappingTours[0].endDate} tarihlerinde "${overlappingTours[0].tourName}" adlı aktif turu bulunuyor. Aynı müşteri aynı günlerde hem turda hem kiralık araçta olamaz!`
          });
          return;
        }
      } else {
        const maxGuestId = mockGuests.length > 0 ? Math.max(...mockGuests.map((g: MasterGuest) => g.id)) : 0;
        const resolvedIdType = idType === 'pasaport' ? 'pasaport' : 'tc';
        const newGuest: MasterGuest = {
          id: maxGuestId + 1,
          name: newRental.customerName.toUpperCase(),
          phone: newRental.phone || '', // already normalized from the rental
          email: newRental.email || '',
          idType: newRental.idNumber ? resolvedIdType : 'tc',
          passportNo: newRental.idNumber || '',
          country: country || '',
          notes: `Rent a Car müşterisi olarak eklendi. Referans: ${newRental.referenceNo}`,
          source: 'rent_a_car',
          createdAt: new Date().toISOString()
        };
        mockGuests.push(newGuest);
        saveGuests();
      }
    }

    logActivity(req, 'create', 'rental', newRental.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newRental.customerName} müşterili kiralama eklendi`, { created: { referenceNo: newRental.referenceNo, customerName: newRental.customerName, vehiclePlate: newRental.vehiclePlate } });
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

    const { idNumber, idType } = req.body;
    if (idNumber) {
      if (idType === 'tc') {
        const error = validateTC(idNumber);
        if (error) {
          res.status(400).json({ success: false, message: error });
          return;
        }
      }
    }

    // Check customer overlap on update
    const newCustomerName = req.body.customerName || mockRentals[index].customerName;
    const newIdNumber = req.body.idNumber || mockRentals[index].idNumber;
    const newStartDate = req.body.startDate || mockRentals[index].startDate;
    const newEndDate = req.body.endDate || mockRentals[index].endDate;
    if (newCustomerName) {
      const guest = mockGuests.find((g: MasterGuest) =>
        g.name.toUpperCase() === newCustomerName.toUpperCase() &&
        (newIdNumber ? g.passportNo === newIdNumber : false)
      );
      if (guest) {
        const overlappingTours = mockTours.filter((t: Tour) => {
          if (t.status !== 'AKTİF') return false;
          if (t.guestId !== guest.id) return false;
          return datesOverlap(t.startDate, t.endDate, newStartDate, newEndDate);
        });
        if (overlappingTours.length > 0) {
          res.status(409).json({
            success: false,
            message: `Bu müşterinin ${overlappingTours[0].startDate} - ${overlappingTours[0].endDate} tarihlerinde "${overlappingTours[0].tourName}" adlı aktif turu bulunuyor. Aynı müşteri aynı günlerde hem turda hem kiralık araçta olamaz!`
          });
          return;
        }
      }
    }

    // Check customer overlap with other active rentals on update
    const newStatus = req.body.status || mockRentals[index].status;
    if (newCustomerName && newIdNumber && (newStatus === 'AKTİF' || newStatus === 'BEKLEMEDE')) {
      const overlappingRental = mockRentals.find((r: Rental) =>
        r.id !== id &&
        r.status === 'AKTİF' &&
        r.customerName.toUpperCase() === newCustomerName.toUpperCase() &&
        r.idNumber === newIdNumber &&
        datesOverlap(r.startDate, r.endDate, newStartDate, newEndDate)
      );
      if (overlappingRental) {
        res.status(409).json({
          success: false,
          message: `Bu müşterinin ${overlappingRental.startDate} - ${overlappingRental.endDate} tarihlerinde "${overlappingRental.referenceNo}" referanslı aktif bir kiralama kaydı bulunuyor. Aynı müşteriye aynı günlerde birden fazla araç kiralanamaz!`
        });
        return;
      }
    }

    const oldState = {
      status: mockRentals[index].status,
      customerName: mockRentals[index].customerName,
      vehiclePlate: mockRentals[index].vehiclePlate,
      startDate: mockRentals[index].startDate,
      endDate: mockRentals[index].endDate,
      dailyPrice: mockRentals[index].dailyPrice,
      totalPrice: mockRentals[index].totalPrice,
      totalCost: mockRentals[index].totalCost,
      notes: mockRentals[index].notes
    };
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
      if (oldState.status !== newStatus) {
        if (newStatus === 'AKTİF') {
          mockVehicles[vehicleIdx].status = 'KİRALI';
        } else if (newStatus === 'TAMAMLANAN' || newStatus === 'İPTAL') {
          mockVehicles[vehicleIdx].status = 'MÜSAİT';
        }
        saveVehicles();
      }
    }

    const updated = mockRentals[index];
    const changes: Record<string, { from: any; to: any }> = {};
    if (updated.status !== oldState.status) changes.status = { from: oldState.status, to: updated.status };
    if (updated.customerName !== oldState.customerName) changes.customerName = { from: oldState.customerName, to: updated.customerName };
    if (updated.vehiclePlate !== oldState.vehiclePlate) changes.vehiclePlate = { from: oldState.vehiclePlate, to: updated.vehiclePlate };
    if (updated.startDate !== oldState.startDate) changes.startDate = { from: oldState.startDate, to: updated.startDate };
    if (updated.endDate !== oldState.endDate) changes.endDate = { from: oldState.endDate, to: updated.endDate };
    if (updated.dailyPrice !== oldState.dailyPrice) changes.dailyPrice = { from: oldState.dailyPrice, to: updated.dailyPrice };
    if (updated.totalPrice !== oldState.totalPrice) changes.totalPrice = { from: oldState.totalPrice, to: updated.totalPrice };
    if (updated.totalCost !== oldState.totalCost) changes.totalCost = { from: oldState.totalCost, to: updated.totalCost };
    if (updated.notes !== oldState.notes) changes.notes = { from: oldState.notes, to: updated.notes };
    logActivity(req, 'update', 'rental', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updated.customerName} müşterili kiralama güncellendi`, { changes });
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

    logActivity(req, 'delete', 'rental', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deleted.customerName} müşterili kiralama silindi`, { deleted: { referenceNo: deleted.referenceNo, customerName: deleted.customerName, vehiclePlate: deleted.vehiclePlate } });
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

export const changeRentalVehicle = (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id as string);
    const index = mockRentals.findIndex((r: Rental) => r.id === id);

    if (index === -1) {
      res.status(404).json({ success: false, message: 'Kiralama bulunamadı' });
      return;
    }

    const rental = mockRentals[index];
    if (rental.status !== 'AKTİF') {
      res.status(400).json({ success: false, message: 'Sadece aktif kiralamalarda araç değişikliği yapılabilir!' });
      return;
    }

    const { newVehicleId, reason, reasonNote } = req.body;
    if (!newVehicleId) {
      res.status(400).json({ success: false, message: 'Yeni araç seçilmelidir!' });
      return;
    }

    const oldVehicle = mockVehicles.find((v: any) => v.id === rental.vehicleId);
    const newVehicle = mockVehicles.find((v: any) => v.id === Number(newVehicleId));
    if (!newVehicle) {
      res.status(404).json({ success: false, message: 'Yeni araç bulunamadı!' });
      return;
    }
    if (newVehicle.status !== 'MÜSAİT') {
      res.status(400).json({ success: false, message: 'Seçilen araç şu an müsait değil!' });
      return;
    }

    // Release old vehicle
    if (oldVehicle) {
      if (reason === 'ariza' || reason === 'kaza') {
        oldVehicle.status = 'BAKIMDA';
      } else {
        oldVehicle.status = 'MÜSAİT';
      }
    }

    // Assign new vehicle
    newVehicle.status = 'KİRALI';
    saveVehicles();

    // Update rental
    const oldPlate = rental.vehiclePlate;
    const oldInfo = rental.vehicleInfo;
    rental.vehicleId = newVehicle.id;
    rental.vehiclePlate = newVehicle.plate;
    rental.vehicleInfo = `${newVehicle.brand || ''} ${newVehicle.model || ''}`.trim();
    saveRentals();

    logActivity(req, 'update', 'rental', id,
      `${(req as any).user?.name || 'Bilinmeyen'} tarafından araç değişikliği: ${oldPlate} → ${newVehicle.plate} (sebep: ${reason === 'kaza' ? 'Kaza' : reason === 'ariza' ? 'Arıza' : 'Memnuniyetsizlik'})`,
      {
        changes: {
          vehicle: { from: oldPlate, to: newVehicle.plate },
          reason,
          reasonNote: reasonNote || ''
        }
      }
    );

    res.json({ success: true, data: rental, message: `Araç ${oldPlate} → ${newVehicle.plate} olarak değiştirildi.` });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Araç değişikliği sırasında hata oluştu',
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    });
  }
};