import { Vehicle, Driver, Rental, Trip, HotelReservation, InternationalTour, MasterGuest, Companion } from '../types';
import { loadFromFile, saveToFile } from './storage';

const DB_KEY_TOURS = 'tours';
const DB_KEY_VEHICLES = 'vehicles';
const DB_KEY_DRIVERS = 'drivers';
const DB_KEY_RENTALS = 'rentals';
const DB_KEY_TRIPS = 'trips';
const DB_KEY_HOTELS = 'hotels';
const DB_KEY_INTERNATIONAL = 'internationalTours';
const DB_KEY_TOUR_PROGRAMS = 'tourPrograms';
const DB_KEY_GUESTS = 'guests';
const DB_KEY_COMPANIONS = 'companions';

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
  companionIds?: number[];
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
    phone: '05321234567',
    email: 'ahmet@example.com',
    passportNo: 'TR123456789',
    notes: 'Gluten alerjisi var. Deniz kenarında otel tercih edilmeli.',
    createdAt: '2026-01-15T00:00:00.000Z'
  },
  {
    id: 2,
    name: 'ZEYNEP KAYA',
    phone: '05339876543',
    email: 'zeynep@example.com',
    passportNo: 'TR987654321',
    notes: 'Yürüme engelli, tekerlekli sandalye erişimi olan araç ve otel gerekiyor.',
    createdAt: '2026-02-10T00:00:00.000Z'
  }
];

const defaultCompanions: Companion[] = [
  {
    id: 1,
    masterGuestId: 1,
    name: 'AYŞE YILMAZ',
    birthDate: '1985-06-15',
    relationship: 'Eşi',
    notes: 'Deniz ürünleri alerjisi var.',
    createdAt: '2026-01-15T00:00:00.000Z'
  },
  {
    id: 2,
    masterGuestId: 1,
    name: 'ALİ YILMAZ',
    birthDate: '2010-03-22',
    relationship: 'Oğlu',
    notes: 'Çocuk koltuğu gerekli.',
    createdAt: '2026-01-15T00:00:00.000Z'
  },
  {
    id: 3,
    masterGuestId: 2,
    name: 'MEHMET KAYA',
    birthDate: '1980-11-05',
    relationship: 'Eşi',
    notes: '',
    createdAt: '2026-02-10T00:00:00.000Z'
  }
];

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
export let mockVehicles: Vehicle[] = loadFromFile(DB_KEY_VEHICLES, defaultVehicles);
export let mockDrivers: Driver[] = loadFromFile(DB_KEY_DRIVERS, defaultDrivers);
export let mockRentals: Rental[] = loadFromFile(DB_KEY_RENTALS, defaultRentals);
export let mockTrips: Trip[] = loadFromFile(DB_KEY_TRIPS, defaultTrips);
export let mockHotelReservations: HotelReservation[] = loadFromFile(DB_KEY_HOTELS, defaultHotels);
export let mockInternationalTours: InternationalTour[] = loadFromFile(DB_KEY_INTERNATIONAL, defaultInternationalTours);
export let mockTourPrograms: TourProgram[] = loadFromFile(DB_KEY_TOUR_PROGRAMS, defaultTourPrograms);
export let mockGuests: MasterGuest[] = loadFromFile(DB_KEY_GUESTS, defaultGuests);
export let mockCompanions: Companion[] = loadFromFile(DB_KEY_COMPANIONS, defaultCompanions);

export function saveVehicles(): void { saveToFile(DB_KEY_VEHICLES, mockVehicles); }
export function saveDrivers(): void { saveToFile(DB_KEY_DRIVERS, mockDrivers); }
export function saveRentals(): void { saveToFile(DB_KEY_RENTALS, mockRentals); }
export function saveTrips(): void { saveToFile(DB_KEY_TRIPS, mockTrips); }
export function saveHotels(): void { saveToFile(DB_KEY_HOTELS, mockHotelReservations); }
export function saveInternationalTours(): void { saveToFile(DB_KEY_INTERNATIONAL, mockInternationalTours); }
export function saveTourPrograms(): void { saveToFile(DB_KEY_TOUR_PROGRAMS, mockTourPrograms); }
export function saveGuests(): void { saveToFile(DB_KEY_GUESTS, mockGuests); }
export function saveCompanions(): void { saveToFile(DB_KEY_COMPANIONS, mockCompanions); }