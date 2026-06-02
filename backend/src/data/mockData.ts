import { Vehicle, Driver, Rental, Trip, HotelReservation, InternationalTour, MasterGuest, TourParticipant, User, VehicleMaintenanceLog } from '../types';
import { loadFromFile, saveToFile, initCounters, reseedCounter } from './storage';

initCounters();

const DB_KEY_TOURS = 'tours';
const DB_KEY_VEHICLES = 'vehicles';
const DB_KEY_DRIVERS = 'drivers';
const DB_KEY_RENTALS = 'rentals';
const DB_KEY_TRIPS = 'trips';
const DB_KEY_HOTELS = 'hotels';
const DB_KEY_INTERNATIONAL = 'internationalTours';
const DB_KEY_TOUR_PROGRAMS = 'tourPrograms';
const DB_KEY_GUESTS = 'guests';
const DB_KEY_TOUR_PARTICIPANTS = 'tourParticipants';
const DB_KEY_USERS = 'users';
const DB_KEY_MAINTENANCE_LOGS = 'maintenanceLogs';

// TURLAR
export interface Tour {
  id: number;
  tourName: string;
  vehicleId: number;
  vehiclePlate: string;
  driverId: number | null;
  driverName: string;
  customerName: string;
  startDate: string;
  endDate: string;
  salePrice: number;
  cost: number;
  profit: number;
  status: string;
  createdAt: string;
  tourProgramId?: number;
  guestId?: number;
}

// TUR PROGRAMI
export interface TourProgram {
  id: number;
  name: string;
  type: 'gunluk' | 'haftalik' | 'ozel';
  defaultSalePrice: number;
  defaultCost: number;
  description: string;
  createdAt: string;
}

const defaultVehicles: Vehicle[] = [
  {
    id: 1,
    plate: '34 ABC 123',
    brand: 'TOYOTA',
    model: 'COROLLA',
    vehicleType: 'vip',
    segment: 'EKONOMİ',
    fuelType: 'BENZİN',
    year: 2023,
    status: 'MÜSAİT',
    insuranceCost: 1500,
    cascoCost: 2000,
    mtvCost: 500,
    maintenanceCost: 1000,
    ownerName: 'OZMAL',
    driverName: 'Ahmet Yılmaz',
    driverId: 1,
    isOzmal: 'yes',
    km: 0,
    insuranceStartDate: '2026-01-01',
    vin: ''
  },
  {
    id: 2,
    plate: '34 XYZ 456',
    brand: 'BMW',
    model: '5 SERIES',
    vehicleType: 'vip',
    segment: 'PREMIUM',
    fuelType: 'DİZEL',
    year: 2024,
    status: 'KİRALI',
    insuranceCost: 3000,
    cascoCost: 4000,
    mtvCost: 800,
    maintenanceCost: 2000,
    ownerName: 'ACAR OTO',
    driverName: 'Mehmet Demir',
    driverId: 2,
    isOzmal: '',
    km: 50000,
    vin: ''
  },
  {
    id: 3,
    plate: '06 MNO 789',
    brand: 'MERCEDES',
    model: 'E-CLASS',
    vehicleType: 'rental',
    segment: 'PREMIUM',
    fuelType: 'DİZEL',
    year: 2023,
    status: 'BAKIMDA',
    insuranceCost: 3500,
    cascoCost: 4500,
    mtvCost: 900,
    maintenanceCost: 2500,
    ownerName: '',
    driverName: '',
    isOzmal: '',
    km: 120000,
    vin: ''
  }
];

const defaultDrivers: Driver[] = [
  {
    id: 1,
    name: 'Ahmet Yılmaz',
    phone: '05321234567',
    licenseNo: 'TR123456789',
    salaryType: 'sabit',
    monthlySalary: 20000,
    dailyWage: 0,
    bonus: 1000,
    status: 'aktif'
  },
  {
    id: 2,
    name: 'Mehmet Demir',
    phone: '05329876543',
    licenseNo: 'TR987654321',
    salaryType: 'is_basi',
    monthlySalary: 0,
    dailyWage: 500,
    bonus: 2000,
    status: 'aktif'
  },
  {
    id: 3,
    name: 'Fatih Kaya',
    phone: '05335556666',
    licenseNo: 'TR111222333',
    salaryType: 'sabit',
    monthlySalary: 18000,
    dailyWage: 0,
    bonus: 1500,
    status: 'pasif'
  },
  {
    id: 4,
    name: 'KENAN KOÇ',
    phone: '05323672610',
    licenseNo: '',
    salaryType: 'sabit',
    monthlySalary: 0,
    dailyWage: 0,
    bonus: 0,
    status: 'aktif'
  }
];

const defaultRentals: Rental[] = [
  {
    id: 1,
    referenceNo: 'KİRALAMA-0001',
    customerName: 'Ahmet Yılmaz',
    idNumber: '12345678901',
    phone: '0532 123 45 67',
    email: 'ahmet@example.com',
    vehicleId: 1,
    vehiclePlate: '34 ABC 123',
    vehicleInfo: 'Mercedes Vito',
    startDate: '2026-02-23',
    endDate: '2026-02-25',
    rentalDays: 2,
    dailyPrice: 2000,
    totalPrice: 4000,
    totalCost: 3000,
    netProfit: 1000,
    status: 'TAMAMLANAN'
  },
  {
    id: 2,
    referenceNo: 'KİRALAMA-0002',
    customerName: 'Hasan Çelik',
    idNumber: '98765432109',
    phone: '0533 987 65 43',
    email: 'hasan@example.com',
    vehicleId: 2,
    vehiclePlate: '34 DEF 456',
    vehicleInfo: 'BMW 5 Serisi',
    startDate: '2026-02-24',
    endDate: '2026-02-28',
    rentalDays: 4,
    dailyPrice: 3000,
    totalPrice: 12000,
    totalCost: 6500,
    netProfit: 5500,
    status: 'BEKLEMEDE'
  }
];

const defaultTrips: Trip[] = [
  {
    id: 1,
    referenceNo: 'TRP20260223001',
    tripType: 'gunluk',
    tripName: 'İstanbul Şehir Turu',
    vehicleId: 2,
    driverId: 1,
    customerName: 'Gülnaz Şahin',
    startDate: '2026-02-23',
    endDate: '2026-02-23',
    tripDays: 1,
    salePrice: 3000,
    fuelCost: 500,
    driverCost: 400,
    vehicleCost: 800,
    totalCost: 1700,
    netProfit: 1300,
    status: 'completed'
  }
];

const defaultTourPrograms: TourProgram[] = [
  {
    id: 1,
    name: 'Günlük Şehir Turu',
    type: 'gunluk',
    defaultSalePrice: 3000,
    defaultCost: 1500,
    description: '09:00 - Otelde buluşma\n10:00 - Tarihi yarımada turu\n12:30 - Öğle yemeği\n14:00 - Kapalıçarşı ziyareti\n16:00 - Otele dönüş',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 2,
    name: 'Haftalık Karadeniz Turu',
    type: 'haftalik',
    defaultSalePrice: 15000,
    defaultCost: 8500,
    description: '1. Gün: İstanbul - Bolu - Karabük\n2. Gün: Safranbolu - Amasra\n3. Gün: Sinop - Samsun\n4. Gün: Trabzon - Uzungöl\n5. Gün: Ayder Yaylası\n6. Gün: Rize - Artvin\n7. Gün: Dönüş',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 3,
    name: 'Özel VIP Transfer',
    type: 'ozel',
    defaultSalePrice: 5000,
    defaultCost: 2500,
    description: 'Özel VIP araç ile transfer hizmeti.\nGidiş-dönüş dahildir.\nSürücü + rehber eşliğinde.',
    createdAt: '2026-01-01T00:00:00.000Z'
  }
];

const defaultGuests: MasterGuest[] = [
  {
    id: 1,
    name: 'AHMET YILMAZ',
    phone: '+905321234567',
    email: 'ahmet@example.com',
    idType: 'tc',
    passportNo: '12345678901',
    country: 'Türkiye',
    notes: 'Gluten alerjisi var. Deniz kenarında otel tercih edilmeli.',
    source: 'potansiyel',
    createdAt: '2026-01-15T00:00:00.000Z'
  },
  {
    id: 2,
    name: 'ZEYNEP KAYA',
    phone: '+905339876543',
    email: 'zeynep@example.com',
    idType: 'pasaport',
    passportNo: 'TR987654321',
    country: 'Türkiye',
    notes: 'Yürüme engelli, tekerlekli sandalye erişimi olan araç ve otel gerekiyor.',
    source: 'potansiyel',
    createdAt: '2026-02-10T00:00:00.000Z'
  }
];

const defaultTourParticipants: TourParticipant[] = [];

const defaultHotels: HotelReservation[] = [
  {
    id: 1,
    referenceNo: 'HOT20260223001',
    hotelName: 'Four Seasons Istanbul',
    customerName: 'Levent Kaya',
    checkInDate: '2026-02-23',
    checkOutDate: '2026-02-25',
    nights: 2,
    salePrice: 15000,
    supplyCost: 12000,
    commission: 3000,
    netProfit: 3000,
    status: 'pending'
  }
];

const defaultUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@turizmerp.com',
    password: '$2b$10$Mv1KKD1bsaHnZAubnypi9eKBOzgIgdegUVeZE0ZBYxX6i5lL.9dS2', // admin123
    phone: '05321111111',
    role: 'SUPER_ADMIN',
    name: 'Sistem Yöneticisi',
    active: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 2,
    username: 'operator',
    email: 'operator@turizmerp.com',
    password: '$2b$10$oCeFrccJRJIfRPP.XguszOIsSU8hUoYIfFnks6ygF3mQEeM/WgU1i', // user123
    phone: '05322222222',
    role: 'OPERATOR',
    name: 'Operatör Kullanıcı',
    active: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 3,
    username: 'driver',
    email: 'driver@turizmerp.com',
    password: '$2b$10$oCeFrccJRJIfRPP.XguszOIsSU8hUoYIfFnks6ygF3mQEeM/WgU1i', // user123
    phone: '05323333333',
    role: 'DRIVER',
    name: 'Şoför Kullanıcı',
    active: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  }
];

const defaultInternationalTours: InternationalTour[] = [
  {
    id: 1,
    referenceNo: 'INT20260223001',
    tourName: 'Yunanistan 5 Günlük Tur',
    customerName: 'Serkan Yılmaz',
    salePrice: 50000,
    supplyCost: 35000,
    commissionRate: 10,
    commissionFixed: 0,
    commission: 5000,
    netProfit: 10000,
    startDate: '2026-03-01',
    endDate: '2026-03-05',
    status: 'pending'
  }
];

export let mockTours: Tour[] = [];
export let mockVehicles: Vehicle[] = loadFromFile(DB_KEY_VEHICLES, defaultVehicles).map(v => ({
  ...v,
  vehicleType: (v as any).vehicleType || 'vip'
}));
export let mockDrivers: Driver[] = loadFromFile(DB_KEY_DRIVERS, defaultDrivers);
export let mockRentals: Rental[] = loadFromFile(DB_KEY_RENTALS, defaultRentals);
export let mockTrips: Trip[] = loadFromFile(DB_KEY_TRIPS, defaultTrips);
export let mockHotelReservations: HotelReservation[] = loadFromFile(DB_KEY_HOTELS, defaultHotels);
export let mockInternationalTours: InternationalTour[] = loadFromFile(DB_KEY_INTERNATIONAL, defaultInternationalTours);
export let mockTourPrograms: TourProgram[] = loadFromFile(DB_KEY_TOUR_PROGRAMS, defaultTourPrograms);
export let mockGuests: MasterGuest[] = loadFromFile(DB_KEY_GUESTS, defaultGuests);
export let mockTourParticipants: TourParticipant[] = loadFromFile(DB_KEY_TOUR_PARTICIPANTS, defaultTourParticipants);
export let mockUsers: User[] = loadFromFile(DB_KEY_USERS, defaultUsers);
export let mockMaintenanceLogs: VehicleMaintenanceLog[] = loadFromFile(DB_KEY_MAINTENANCE_LOGS, []);

export function saveVehicles(): void { saveToFile(DB_KEY_VEHICLES, mockVehicles); }
export function saveDrivers(): void { saveToFile(DB_KEY_DRIVERS, mockDrivers); }
export function saveRentals(): void { saveToFile(DB_KEY_RENTALS, mockRentals); }
export function saveTrips(): void { saveToFile(DB_KEY_TRIPS, mockTrips); }
export function saveHotels(): void { saveToFile(DB_KEY_HOTELS, mockHotelReservations); }
export function saveInternationalTours(): void { saveToFile(DB_KEY_INTERNATIONAL, mockInternationalTours); }
export function saveTourPrograms(): void { saveToFile(DB_KEY_TOUR_PROGRAMS, mockTourPrograms); }
export function saveGuests(): void { saveToFile(DB_KEY_GUESTS, mockGuests); }
export function saveTourParticipants(): void { saveToFile(DB_KEY_TOUR_PARTICIPANTS, mockTourParticipants); }
export function saveUsers(): void { saveToFile(DB_KEY_USERS, mockUsers); }
export function saveMaintenanceLogs(): void { saveToFile(DB_KEY_MAINTENANCE_LOGS, mockMaintenanceLogs); }