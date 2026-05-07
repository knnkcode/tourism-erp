import { Router } from 'express';
import {
  getAllVehicles,
  getVehicleById,
  getVehiclesByStatus,
  getVehiclesBySegment,
  calculateVehicleCost,
  getVehicleStatistics,
  addVehicle,
  updateVehicle,
  deleteVehicle
} from '../controllers/vehicleController';
import {
  getAllDrivers,
  getDriverById,
  getDriversBySalaryType,
  calculateDriverCost,
  getDriverStatistics,
  addDriver,
  updateDriver,
  deleteDriver
} from '../controllers/driverController';
import {
  getAllRentals,
  getRentalById,
  getRentalsByStatus,
  calculateRentalProfit,
  getRentalStatistics,
  addRental,
  updateRental,
  deleteRental
} from '../controllers/rentalController';
import {
  getTours,
  addTour,
  updateTour,
  deleteTour
} from '../controllers/tourController';
import {
  getAllHotels,
  getHotelById,
  addHotel,
  updateHotel,
  deleteHotel
} from '../controllers/hotelController';
import {
  getAllInternationalTours,
  getInternationalTourById,
  addInternationalTour,
  updateInternationalTour,
  deleteInternationalTour
} from '../controllers/internationalTourController';
import {
  getAll as getAllTourPrograms,
  getById as getTourProgramById,
  add as addTourProgram,
  update as updateTourProgram,
  remove as deleteTourProgram
} from '../controllers/tourProgramController';
import {
  getAllGuests,
  getGuestById,
  addGuest,
  updateGuest,
  deleteGuest,
  getCompanions,
  addCompanion,
  updateCompanion,
  deleteCompanion
} from '../controllers/guestController';

const router = Router();

// ============ VEHICLE (ARAÇ) ROUTES ============
router.get('/vehicles', getAllVehicles);
router.get('/vehicles/:id', getVehicleById);
router.get('/vehicles/status/:status', getVehiclesByStatus);
router.get('/vehicles/segment/:segment', getVehiclesBySegment);
router.get('/vehicles/cost/:id/:days', calculateVehicleCost);
router.get('/vehicles/stats/all', getVehicleStatistics);
router.post('/vehicles', addVehicle);
router.put('/vehicles/:id', updateVehicle);
router.delete('/vehicles/:id', deleteVehicle);

// ============ DRIVER (ŞOFÖR) ROUTES ============
router.get('/drivers', getAllDrivers);
router.get('/drivers/:id', getDriverById);
router.get('/drivers/salary-type/:salaryType', getDriversBySalaryType);
router.get('/drivers/cost/:id/:days', calculateDriverCost);
router.get('/drivers/stats/all', getDriverStatistics);
router.post('/drivers', addDriver);
router.put('/drivers/:id', updateDriver);
router.delete('/drivers/:id', deleteDriver);

// ============ RENTAL (KİRALAMA) ROUTES ============
router.get('/rentals', getAllRentals);
router.get('/rentals/:id', getRentalById);
router.get('/rentals/status/:status', getRentalsByStatus);
router.get('/rentals/profit/all', calculateRentalProfit);
router.get('/rentals/stats/all', getRentalStatistics);
router.post('/rentals', addRental);
router.put('/rentals/:id', updateRental);
router.delete('/rentals/:id', deleteRental);

// ============ TOUR (TUR) ROUTES ============
router.get('/tours', getTours);
router.post('/tours', addTour);
router.put('/tours/:id', updateTour);
router.delete('/tours/:id', deleteTour);

// ============ HOTEL (OTEL) ROUTES ============
router.get('/hotels', getAllHotels);
router.get('/hotels/:id', getHotelById);
router.post('/hotels', addHotel);
router.put('/hotels/:id', updateHotel);
router.delete('/hotels/:id', deleteHotel);

// ============ INTERNATIONAL TOUR (YURTDIŞI TUR) ROUTES ============
router.get('/international-tours', getAllInternationalTours);
router.get('/international-tours/:id', getInternationalTourById);
router.post('/international-tours', addInternationalTour);
router.put('/international-tours/:id', updateInternationalTour);
router.delete('/international-tours/:id', deleteInternationalTour);

// ============ TOUR PROGRAM (TUR PROGRAMI) ROUTES ============
router.get('/tour-programs', getAllTourPrograms);
router.get('/tour-programs/:id', getTourProgramById);
router.post('/tour-programs', addTourProgram);
router.put('/tour-programs/:id', updateTourProgram);
router.delete('/tour-programs/:id', deleteTourProgram);

// ============ GUEST (MÜŞTERİ) ROUTES ============
router.get('/guests', getAllGuests);
router.get('/guests/:id', getGuestById);
router.post('/guests', addGuest);
router.put('/guests/:id', updateGuest);
router.delete('/guests/:id', deleteGuest);

// ============ COMPANION (REFAKATÇİ) ROUTES ============
router.get('/guests/:masterId/companions', getCompanions);
router.post('/guests/:masterId/companions', addCompanion);
router.put('/companions/:id', updateCompanion);
router.delete('/companions/:id', deleteCompanion);

export default router;