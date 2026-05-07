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
  passportNo: string;
  notes: string;
  createdAt: string;
}

export interface Companion {
  id: number;
  masterGuestId: number;
  name: string;
  birthDate: string;
  relationship: string;
  notes: string;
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

export interface Vehicle {
  id: number;
  plate: string;
  brand: string;
  model: string;
  segment: string;
  fuelType: string;
  year: number;
  status: string;
  ownerName?: string;
  driverName?: string;
  isOzmal?: string;
  km: number;
  isNewKm?: string;
  insuranceStartDate?: string;
  vin?: string;
}
