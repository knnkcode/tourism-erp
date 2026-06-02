export interface Driver {
  id: number;
  name: string;
  phone: string;
  photo?: string;
}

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

export interface TourProgram {
  id: number;
  name: string;
  type: 'gunluk' | 'haftalik' | 'ozel';
  defaultSalePrice: number;
  defaultCost: number;
  description: string;
  createdAt: string;
}

export type UserRole = 'SUPER_ADMIN' | 'OPERATOR' | 'DRIVER';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: number;
  plate: string;
  brand: string;
  model: string;
  vehicleType?: string;
  segment: string;
  fuelType: string;
  year: number;
  status: string;
  statusNote?: string;
  ownerName?: string;
  driverName?: string;
  isOzmal?: string;
  km: number;
  isNewKm?: string;
  insuranceStartDate?: string;
  hasCasco?: string;
  cascoEndDate?: string;
  vin?: string;
}
