import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { permission } from '../middleware/permission';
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
  deleteRental,
  changeRentalVehicle
} from '../controllers/rentalController';
import {
  getTours,
  addTour,
  updateTour,
  deleteTour,
  getTourParticipants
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
  deleteGuest
} from '../controllers/guestController';
import {
  getAllLogs as getAllMaintenanceLogs,
  addLog as addMaintenanceLog,
  completeLog as completeMaintenanceLog
} from '../controllers/maintenanceLogController';
import {
  login,
  getProfile,
  changePassword
} from '../controllers/authController';
import {
  getAllUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser
} from '../controllers/userController';
import {
  getAllPermissions,
  updatePermissions,
  resetAllPermissions
} from '../controllers/permissionController';
import { getActivityLogs } from '../controllers/activityLogController';
import {
  getRevenueReport,
  getRentalReport,
  getTourReport,
  getVehicleReport,
  getDriverReport,
  getHotelReport,
  getInternationalTourReport,
  getGuestReport,
} from '../controllers/reportController';

const router = Router();

// ============ AUTH ROUTES (public) ============
router.post('/auth/login', login);

// ============ AUTH ROUTES (protected) ============
router.get('/auth/profile', authenticate, permission('auth', 'profile'), getProfile);
router.put('/auth/change-password', authenticate, permission('auth', 'changePassword'), changePassword);

// ============ ACTIVITY LOGS (only SUPER_ADMIN) ============
router.get('/activity-logs', authenticate, permission('users', 'read'), getActivityLogs);

// ============ PERMISSION MANAGEMENT (only SUPER_ADMIN) ============
router.get('/permissions', authenticate, permission('users', 'read'), getAllPermissions);
router.put('/permissions', authenticate, permission('users', 'update'), updatePermissions);
router.post('/permissions/reset', authenticate, permission('users', 'delete'), resetAllPermissions);

// ============ USER MANAGEMENT (only SUPER_ADMIN) ============
router.get('/users', authenticate, permission('users', 'list'), getAllUsers);
router.get('/users/:id', authenticate, permission('users', 'read'), getUserById);
router.post('/users', authenticate, permission('users', 'create'), addUser);
router.put('/users/:id', authenticate, permission('users', 'update'), updateUser);
router.delete('/users/:id', authenticate, permission('users', 'delete'), deleteUser);

// ============ VEHICLE (ARAÇ) ROUTES ============
router.get('/vehicles/stats/all', authenticate, permission('vehicles', 'statistics'), getVehicleStatistics);
router.get('/vehicles/status/:status', authenticate, permission('vehicles', 'list'), getVehiclesByStatus);
router.get('/vehicles/segment/:segment', authenticate, permission('vehicles', 'list'), getVehiclesBySegment);
router.get('/vehicles/cost/:id/:days', authenticate, permission('vehicles', 'calculateCost'), calculateVehicleCost);
router.get('/vehicles/:id', authenticate, permission('vehicles', 'read'), getVehicleById);
router.get('/vehicles', authenticate, permission('vehicles', 'list'), getAllVehicles);
router.post('/vehicles', authenticate, permission('vehicles', 'create'), addVehicle);
router.put('/vehicles/:id', authenticate, permission('vehicles', 'update'), updateVehicle);
router.delete('/vehicles/:id', authenticate, permission('vehicles', 'delete'), deleteVehicle);

// ============ DRIVER (ŞOFÖR) ROUTES ============
router.get('/drivers/stats/all', authenticate, permission('drivers', 'statistics'), getDriverStatistics);
router.get('/drivers/salary-type/:salaryType', authenticate, permission('drivers', 'list'), getDriversBySalaryType);
router.get('/drivers/cost/:id/:days', authenticate, permission('drivers', 'calculateCost'), calculateDriverCost);
router.get('/drivers/:id', authenticate, permission('drivers', 'read'), getDriverById);
router.get('/drivers', authenticate, permission('drivers', 'list'), getAllDrivers);
router.post('/drivers', authenticate, permission('drivers', 'create'), addDriver);
router.put('/drivers/:id', authenticate, permission('drivers', 'update'), updateDriver);
router.delete('/drivers/:id', authenticate, permission('drivers', 'delete'), deleteDriver);

// ============ RENTAL (KİRALAMA) ROUTES ============
router.get('/rentals/profit/all', authenticate, permission('rentals', 'calculateProfit'), calculateRentalProfit);
router.get('/rentals/stats/all', authenticate, permission('rentals', 'statistics'), getRentalStatistics);
router.get('/rentals/status/:status', authenticate, permission('rentals', 'list'), getRentalsByStatus);
router.get('/rentals/:id', authenticate, permission('rentals', 'read'), getRentalById);
router.get('/rentals', authenticate, permission('rentals', 'list'), getAllRentals);
router.post('/rentals', authenticate, permission('rentals', 'create'), addRental);
router.put('/rentals/:id/change-vehicle', authenticate, permission('rentals', 'update'), changeRentalVehicle);
router.put('/rentals/:id', authenticate, permission('rentals', 'update'), updateRental);
router.delete('/rentals/:id', authenticate, permission('rentals', 'delete'), deleteRental);

// ============ TOUR (TUR) ROUTES ============
router.get('/tours/:tourId/participants', authenticate, permission('tours', 'read'), getTourParticipants);
router.get('/tours', authenticate, permission('tours', 'list'), getTours);
router.post('/tours', authenticate, permission('tours', 'create'), addTour);
router.put('/tours/:id', authenticate, permission('tours', 'update'), updateTour);
router.delete('/tours/:id', authenticate, permission('tours', 'delete'), deleteTour);

// ============ HOTEL (OTEL) ROUTES ============
router.get('/hotels/:id', authenticate, permission('hotels', 'read'), getHotelById);
router.get('/hotels', authenticate, permission('hotels', 'list'), getAllHotels);
router.post('/hotels', authenticate, permission('hotels', 'create'), addHotel);
router.put('/hotels/:id', authenticate, permission('hotels', 'update'), updateHotel);
router.delete('/hotels/:id', authenticate, permission('hotels', 'delete'), deleteHotel);

// ============ INTERNATIONAL TOUR (YURTDIŞI TUR) ROUTES ============
router.get('/international-tours/:id', authenticate, permission('internationalTours', 'read'), getInternationalTourById);
router.get('/international-tours', authenticate, permission('internationalTours', 'list'), getAllInternationalTours);
router.post('/international-tours', authenticate, permission('internationalTours', 'create'), addInternationalTour);
router.put('/international-tours/:id', authenticate, permission('internationalTours', 'update'), updateInternationalTour);
router.delete('/international-tours/:id', authenticate, permission('internationalTours', 'delete'), deleteInternationalTour);

// ============ TOUR PROGRAM (TUR PROGRAMI) ROUTES ============
router.get('/tour-programs/:id', authenticate, permission('tourPrograms', 'read'), getTourProgramById);
router.get('/tour-programs', authenticate, permission('tourPrograms', 'list'), getAllTourPrograms);
router.post('/tour-programs', authenticate, permission('tourPrograms', 'create'), addTourProgram);
router.put('/tour-programs/:id', authenticate, permission('tourPrograms', 'update'), updateTourProgram);
router.delete('/tour-programs/:id', authenticate, permission('tourPrograms', 'delete'), deleteTourProgram);

// ============ GUEST (MÜŞTERİ) ROUTES ============
router.get('/guests/:id', authenticate, permission('guests', 'read'), getGuestById);
router.get('/guests', authenticate, permission('guests', 'list'), getAllGuests);
router.post('/guests', authenticate, permission('guests', 'create'), addGuest);
router.put('/guests/:id', authenticate, permission('guests', 'update'), updateGuest);
router.delete('/guests/:id', authenticate, permission('guests', 'delete'), deleteGuest);

// ============ MAINTENANCE LOG (BAKIM/ARIZA KAYDI) ROUTES ============
router.get('/maintenance-logs', authenticate, permission('maintenanceLogs', 'list'), getAllMaintenanceLogs);
router.post('/maintenance-logs', authenticate, permission('maintenanceLogs', 'create'), addMaintenanceLog);
router.put('/maintenance-logs/:id/complete', authenticate, permission('maintenanceLogs', 'update'), completeMaintenanceLog);

// ============ REPORT ROUTES ============
router.get('/reports/revenue', authenticate, getRevenueReport);
router.get('/reports/rentals', authenticate, getRentalReport);
router.get('/reports/tours', authenticate, getTourReport);
router.get('/reports/vehicles', authenticate, getVehicleReport);
router.get('/reports/drivers', authenticate, getDriverReport);
router.get('/reports/hotels', authenticate, getHotelReport);
router.get('/reports/international-tours', authenticate, getInternationalTourReport);
router.get('/reports/guests', authenticate, getGuestReport);

export default router;
