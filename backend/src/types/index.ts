// Araç (Vehicle) tipi
export interface Vehicle {
  id: number;
  plate: string;
  brand: string;
  model: string;
  vehicleType: 'vip' | 'rental';
  segment: 'EKONOMİ' | 'ORTA' | 'PREMIUM' | 'VIP';
  fuelType: 'BENZİN' | 'DİZEL' | 'ELEKTRİK' | 'HYBRID';
  year: number;
  status: 'MÜSAİT' | 'KİRALI' | 'BAKIMDA' | 'ARIZALI' | 'PASIF';
  statusNote?: string;
  // Sabit aylık giderler
  insuranceCost: number;      // Sigorta (yıllık)
  cascoCost: number;          // Kasko (yıllık)
  mtvCost: number;            // MTV (yıllık)
  maintenanceCost: number;   // Periyodik bakım (yıllık)
  // Değişken giderler (tek seferlik)
  fuelCost?: number;          // Yakıt gideri
  tireCost?: number;          // Lastik gideri
  extraMaintenance?: number;  // Onarım
  extraMaintenanceDesc?: string; // Onarım açıklaması
  otherCost?: number;         // Diğer
  otherCostDesc?: string;     // Diğer açıklaması
  // Araç sahibi ve şoför
  ownerName?: string;
  driverName?: string;
  // Özmal araç
  isOzmal?: string;
  km?: number;
  insuranceStartDate?: string;
  hasCasco?: string;
  cascoEndDate?: string;
  vin?: string;
  // Atanan şoför
  driverId?: number;
  // Geçmiş işlemler
  expenses?: VehicleExpense[];
}

export interface VehicleExpense {
  insuranceCost: number;
  cascoCost: number;
  mtvCost: number;
  maintenanceCost: number;
  fuelCost: number;
  tireCost: number;
  extraMaintenance: number;
  otherCost: number;
  extraMaintenanceDesc?: string;
  otherCostDesc?: string;
  status: string;
  updatedAt: string;
}

// Araç Aylık Maliyet Özeti
export interface VehicleCostSummary {
  vehicleId: number;
  plate: string;
  brand: string;
  model: string;
  monthlyFixedCost: number;   // Aylık sabit gider
  monthlyVariableCost: number; // Aylık değişken gider
  totalMonthlyCost: number;    // Toplam aylık maliyet
}

// Şoför (Driver) tipi
export interface Driver {
  id: number;
  name: string;
  phone: string;
  licenseNo: string;
  photo?: string;  // Fotoğraf URL'si
  salaryType: 'sabit' | 'is_basi';
  monthlySalary: number;    // Sabit maaş (aylık)
  dailyWage: number;         // İş başı günlük yevmiye
  bonus: number;            // Prim/bonus
  status: 'aktif' | 'pasif';
}

// Kiralama (Rental) tipi
export interface Rental {
  id: number;
  referenceNo: string;
  customerName: string;
  idNumber?: string;
  phone?: string;
  email?: string;
  vehicleId: number;
  vehiclePlate: string;
  vehicleInfo?: string;
  driverId?: number;
  startDate: string;
  endDate: string;
  rentalDays?: number;
  dailyPrice?: number;
  salePrice?: number;
  vehicleCost?: number;
  driverCost?: number;
  fuelCost?: number;
  totalCost?: number;
  totalPrice?: number;
  netProfit?: number;
  status: 'BEKLEMEDE' | 'AKTİF' | 'TAMAMLANAN' | 'İPTAL';
  notes?: string;
}

// VIP Tur (Trip) tipi
export interface Trip {
  id: number;
  referenceNo: string;
  tripType: 'gunluk' | 'haftalik';
  tripName: string;
  vehicleId: number;
  driverId: number;
  customerName: string;
  startDate: string;
  endDate: string;
  tripDays: number;
  salePrice: number;
  fuelCost: number;
  driverCost: number;
  vehicleCost: number;
  totalCost: number;
  netProfit: number;
  status: 'pending' | 'completed' | 'cancelled';
}

// Otel Rezervasyonu (HotelReservation) tipi
export interface HotelReservation {
  id: number;
  referenceNo: string;
  hotelName: string;
  customerName: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  salePrice: number;
  supplyCost: number;
  commission: number;
  netProfit: number;
  status: 'pending' | 'completed' | 'cancelled';
}

// Ana Müşteri (MasterGuest) tipi
export interface MasterGuest {
  id: number;
  name: string;
  phone: string;
  email: string;
  idType: 'tc' | 'pasaport';
  passportNo: string;
  country: string;
  notes: string;
  source: 'vip_tur' | 'rent_a_car' | 'potansiyel' | 'konaklama';
  createdAt: string;
}

// Tur Katılımcısı (TourParticipant) tipi
export interface TourParticipant {
  id: number;
  tourId: number;
  customerId: number;
  role: 'main' | 'companion';
  createdAt: string;
}

// Tur Programı (TourProgram) tipi
export interface TourProgram {
  id: number;
  name: string;
  type: 'gunluk' | 'haftalik' | 'ozel';
  defaultSalePrice: number;
  defaultCost: number;
  description: string;
  createdAt: string;
}

// Yurt Dışı Tur (InternationalTour) tipi
export interface InternationalTour {
  id: number;
  referenceNo: string;
  tourName: string;
  customerName: string;
  salePrice: number;
  supplyCost: number;
  commissionRate: number;
  commissionFixed: number;
  commission: number;
  netProfit: number;
  startDate: string;
  endDate: string;
  status: 'pending' | 'completed' | 'cancelled';
}

// Araç Bakım/Arıza Kaydı (VehicleMaintenanceLog) tipi
export interface VehicleMaintenanceLog {
  id: number;
  vehicleId: number;
  statusType: 'BAKIMDA' | 'ARIZALI';
  description: string;
  estimatedReturnDate?: string;
  cost?: number;
  createdAt: string;
  completed: boolean;
  completedAt?: string;
}

// Aktivite Log (ActivityLog) tipi
export interface ActivityLogEntry {
  id: number;
  userId: number;
  userName: string;
  userRole: string;
  action: 'create' | 'update' | 'delete' | 'login';
  resource: string;
  resourceId?: number;
  description: string;
  details?: Record<string, any>;
  timestamp: string;
}

// Kullanıcı (User) tipi
export type UserRole = 'SUPER_ADMIN' | 'OPERATOR' | 'DRIVER';

export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}