import { Request, Response } from 'express';
import { mockGuests, mockCompanions, saveGuests, saveCompanions, MasterGuest, Companion } from '../data/mockData';

// ===== MASTER GUEST (ANA MÜŞTERİ) CRUD =====

export const getAllGuests = (req: Request, res: Response): void => {
  res.json(mockGuests);
};

export const getGuestById = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const guest = mockGuests.find((g: MasterGuest) => g.id === id);
  if (!guest) {
    res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    return;
  }
  const companions = mockCompanions.filter((c: Companion) => c.masterGuestId === id);
  res.json({ ...guest, companions });
};

export const addGuest = (req: Request, res: Response): void => {
  const { name, phone, email, passportNo, notes } = req.body;
  const maxId = mockGuests.length > 0 ? Math.max(...mockGuests.map((g: MasterGuest) => g.id)) : 0;
  const newGuest: MasterGuest = {
    id: maxId + 1,
    name: (name || '').toUpperCase(),
    phone: phone || '',
    email: email || '',
    passportNo: passportNo || '',
    notes: notes || '',
    createdAt: new Date().toISOString()
  };
  mockGuests.push(newGuest);
  saveGuests();
  res.json({ success: true, data: newGuest });
};

export const updateGuest = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockGuests.findIndex((g: MasterGuest) => g.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    return;
  }
  const { name, phone, email, passportNo, notes } = req.body;
  mockGuests[index] = {
    ...mockGuests[index],
    name: name !== undefined ? name.toUpperCase() : mockGuests[index].name,
    phone: phone !== undefined ? phone : mockGuests[index].phone,
    email: email !== undefined ? email : mockGuests[index].email,
    passportNo: passportNo !== undefined ? passportNo : mockGuests[index].passportNo,
    notes: notes !== undefined ? notes : mockGuests[index].notes
  };
  saveGuests();
  res.json({ success: true, data: mockGuests[index] });
};

export const deleteGuest = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockGuests.findIndex((g: MasterGuest) => g.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    return;
  }
  mockGuests.splice(index, 1);
  mockCompanions = mockCompanions.filter((c: Companion) => c.masterGuestId !== id);
  saveGuests();
  saveCompanions();
  res.json({ success: true });
};

// ===== COMPANION (REFAKATÇİ) CRUD =====

export const getCompanions = (req: Request, res: Response): void => {
  const masterId = parseInt(req.params.masterId as string);
  const companions = mockCompanions.filter((c: Companion) => c.masterGuestId === masterId);
  res.json(companions);
};

export const addCompanion = (req: Request, res: Response): void => {
  const masterId = parseInt(req.params.masterId as string);
  const masterExists = mockGuests.some((g: MasterGuest) => g.id === masterId);
  if (!masterExists) {
    res.status(404).json({ success: false, message: 'Ana müşteri bulunamadı' });
    return;
  }
  const { name, birthDate, relationship, notes } = req.body;
  const maxId = mockCompanions.length > 0 ? Math.max(...mockCompanions.map((c: Companion) => c.id)) : 0;
  const newCompanion: Companion = {
    id: maxId + 1,
    masterGuestId: masterId,
    name: (name || '').toUpperCase(),
    birthDate: birthDate || '',
    relationship: relationship || '',
    notes: notes || '',
    createdAt: new Date().toISOString()
  };
  mockCompanions.push(newCompanion);
  saveCompanions();
  res.json({ success: true, data: newCompanion });
};

export const updateCompanion = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockCompanions.findIndex((c: Companion) => c.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Refakatçi bulunamadı' });
    return;
  }
  const { name, birthDate, relationship, notes } = req.body;
  mockCompanions[index] = {
    ...mockCompanions[index],
    name: name !== undefined ? name.toUpperCase() : mockCompanions[index].name,
    birthDate: birthDate !== undefined ? birthDate : mockCompanions[index].birthDate,
    relationship: relationship !== undefined ? relationship : mockCompanions[index].relationship,
    notes: notes !== undefined ? notes : mockCompanions[index].notes
  };
  saveCompanions();
  res.json({ success: true, data: mockCompanions[index] });
};

export const deleteCompanion = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockCompanions.findIndex((c: Companion) => c.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Refakatçi bulunamadı' });
    return;
  }
  mockCompanions.splice(index, 1);
  saveCompanions();
  res.json({ success: true });
};
