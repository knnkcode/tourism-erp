import { loadFromFile, saveToFile } from './storage';

const DB_KEY = 'permissions';

const defaultPermissions: Record<string, string[]> = {
  'auth.login': ['PUBLIC'],
  'auth.profile': ['SUPER_ADMIN', 'OPERATOR', 'DRIVER'],
  'auth.changePassword': ['SUPER_ADMIN', 'OPERATOR', 'DRIVER'],

  'users.list': ['SUPER_ADMIN'],
  'users.read': ['SUPER_ADMIN'],
  'users.create': ['SUPER_ADMIN'],
  'users.update': ['SUPER_ADMIN'],
  'users.delete': ['SUPER_ADMIN'],

  'vehicles.list': ['SUPER_ADMIN', 'OPERATOR'],
  'vehicles.read': ['SUPER_ADMIN', 'OPERATOR'],
  'vehicles.create': ['SUPER_ADMIN', 'OPERATOR'],
  'vehicles.update': ['SUPER_ADMIN', 'OPERATOR'],
  'vehicles.delete': ['SUPER_ADMIN', 'OPERATOR'],
  'vehicles.statistics': ['SUPER_ADMIN', 'OPERATOR'],
  'vehicles.calculateCost': ['SUPER_ADMIN'],

  'drivers.list': ['SUPER_ADMIN', 'OPERATOR'],
  'drivers.read': ['SUPER_ADMIN', 'OPERATOR'],
  'drivers.create': ['SUPER_ADMIN', 'OPERATOR'],
  'drivers.update': ['SUPER_ADMIN', 'OPERATOR'],
  'drivers.delete': ['SUPER_ADMIN', 'OPERATOR'],
  'drivers.statistics': ['SUPER_ADMIN', 'OPERATOR'],
  'drivers.calculateCost': ['SUPER_ADMIN'],

  'rentals.list': ['SUPER_ADMIN', 'OPERATOR'],
  'rentals.read': ['SUPER_ADMIN', 'OPERATOR'],
  'rentals.create': ['SUPER_ADMIN', 'OPERATOR'],
  'rentals.update': ['SUPER_ADMIN', 'OPERATOR'],
  'rentals.delete': ['SUPER_ADMIN', 'OPERATOR'],
  'rentals.statistics': ['SUPER_ADMIN'],
  'rentals.calculateProfit': ['SUPER_ADMIN'],

  'tours.list': ['SUPER_ADMIN', 'OPERATOR', 'DRIVER'],
  'tours.read': ['SUPER_ADMIN', 'OPERATOR', 'DRIVER'],
  'tours.create': ['SUPER_ADMIN', 'OPERATOR'],
  'tours.update': ['SUPER_ADMIN', 'OPERATOR'],
  'tours.delete': ['SUPER_ADMIN', 'OPERATOR'],

  'hotels.list': ['SUPER_ADMIN', 'OPERATOR'],
  'hotels.read': ['SUPER_ADMIN', 'OPERATOR'],
  'hotels.create': ['SUPER_ADMIN', 'OPERATOR'],
  'hotels.update': ['SUPER_ADMIN', 'OPERATOR'],
  'hotels.delete': ['SUPER_ADMIN', 'OPERATOR'],

  'internationalTours.list': ['SUPER_ADMIN', 'OPERATOR'],
  'internationalTours.read': ['SUPER_ADMIN', 'OPERATOR'],
  'internationalTours.create': ['SUPER_ADMIN', 'OPERATOR'],
  'internationalTours.update': ['SUPER_ADMIN', 'OPERATOR'],
  'internationalTours.delete': ['SUPER_ADMIN', 'OPERATOR'],

  'tourPrograms.list': ['SUPER_ADMIN', 'OPERATOR'],
  'tourPrograms.read': ['SUPER_ADMIN', 'OPERATOR'],
  'tourPrograms.create': ['SUPER_ADMIN', 'OPERATOR'],
  'tourPrograms.update': ['SUPER_ADMIN', 'OPERATOR'],
  'tourPrograms.delete': ['SUPER_ADMIN', 'OPERATOR'],

  'guests.list': ['SUPER_ADMIN', 'OPERATOR'],
  'guests.read': ['SUPER_ADMIN', 'OPERATOR'],
  'guests.create': ['SUPER_ADMIN', 'OPERATOR'],
  'guests.update': ['SUPER_ADMIN', 'OPERATOR'],
  'guests.delete': ['SUPER_ADMIN', 'OPERATOR'],

  'maintenanceLogs.list': ['SUPER_ADMIN', 'OPERATOR'],
  'maintenanceLogs.create': ['SUPER_ADMIN', 'OPERATOR'],
  'maintenanceLogs.update': ['SUPER_ADMIN', 'OPERATOR'],
};

export let mockPermissions: Record<string, string[]> = loadFromFile(DB_KEY, []).length > 0
  ? Object.fromEntries(loadFromFile<{ key: string; roles: string[] }>(DB_KEY, []).map(p => [p.key, p.roles]))
  : { ...defaultPermissions };

export function getPermissions(): Record<string, string[]> {
  return mockPermissions;
}

export function savePermissions(data: Record<string, string[]>): void {
  mockPermissions = data;
  const arr = Object.entries(data).map(([key, roles]) => ({ key, roles }));
  saveToFile(DB_KEY, arr);
}

export function resetPermissions(): void {
  mockPermissions = { ...defaultPermissions };
  const arr = Object.entries(defaultPermissions).map(([key, roles]) => ({ key, roles }));
  saveToFile(DB_KEY, arr);
}
