import { Request, Response } from 'express';
import { mockGuests, saveGuests } from '../data/mockData';
import type { MasterGuest } from '../types';
import { logActivity } from '../data/activityLog';

function validateTCKN(tc: string): string | null {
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
}

// ===== MASTER GUEST (ANA MÜŞTERİ) CRUD =====

export const getAllGuests = (req: Request, res: Response): void => {
  const guests = mockGuests.map((g: MasterGuest) => ({
    ...g,
    source: (g as any).source || 'potansiyel',
    idType: (g as any).idType || 'tc'
  }));
  res.json(guests);
};

export const getGuestById = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const guest = mockGuests.find((g: MasterGuest) => g.id === id);
  if (!guest) {
    res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    return;
  }
  res.json({ ...guest, idType: (guest as any).idType || 'tc', source: (guest as any).source || 'manual' });
};

export const addGuest = (req: Request, res: Response): void => {
  const { name, phone, email, passportNo, idType, country, notes, source, forcePhoneDuplicate } = req.body;

  if (!name || name.trim().length < 3) {
    res.status(400).json({ success: false, message: 'Müşteri adı en az 3 karakter olmalıdır!' });
    return;
  }
  if (!country) {
    res.status(400).json({ success: false, message: 'Ülke seçimi zorunludur!' });
    return;
  }
  if (email) {
    if (/[çÇğĞıİöÖşŞüÜ]/.test(email)) {
      res.status(400).json({ success: false, message: 'E-posta adresinde Türkçe karakter kullanılamaz!' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, message: 'Geçerli bir e-posta adresi giriniz!' });
      return;
    }
  }
  if (phone) {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^90\d{10}$/.test(cleanPhone)) {
      res.status(400).json({ success: false, message: 'Geçerli bir telefon numarası giriniz!' });
      return;
    }
  }
  if (phone && !forcePhoneDuplicate) {
    const cleanPhone = phone.replace(/\D/g, '');
    const normalized = cleanPhone.replace(/^0/, '90');
    const existingPhone = mockGuests.find((g: MasterGuest) => {
      const gp = g.phone.replace(/\D/g, '').replace(/^0/, '90');
      return gp === normalized;
    });
    if (existingPhone) {
      res.status(400).json({ success: false, message: 'Bu telefon numarası başka bir müşteriye kayıtlı!' });
      return;
    }
  }
  const resolvedIdType = idType === 'pasaport' ? 'pasaport' : 'tc';
  if (resolvedIdType === 'tc' && passportNo) {
    const tcError = validateTCKN(passportNo);
    if (tcError) {
      res.status(400).json({ success: false, message: tcError });
      return;
    }
  }
  if (passportNo) {
    const existingPassport = mockGuests.find((g: MasterGuest) => g.passportNo === passportNo);
    if (existingPassport) {
      res.status(400).json({ success: false, message: resolvedIdType === 'tc' ? 'Bu TC Kimlik numarası başka bir müşteriye kayıtlı!' : 'Bu pasaport numarası başka bir müşteriye kayıtlı!' });
      return;
    }
  }
  const validSources = ['vip_tur', 'rent_a_car', 'potansiyel', 'konaklama'];

  const maxId = mockGuests.length > 0 ? Math.max(...mockGuests.map((g: MasterGuest) => g.id)) : 0;
  const newGuest: MasterGuest = {
    id: maxId + 1,
    name: (name || '').toUpperCase(),
    phone: (() => {
      const cleaned = (phone || '').replace(/\D/g, '');
      return cleaned ? `+${cleaned.replace(/^05/, '905')}` : '';
    })(),
    email: email || '',
    idType: resolvedIdType,
    passportNo: passportNo || '',
    country: country || '',
    notes: notes || '',
    source: validSources.includes(source) ? source : 'manual',
    createdAt: new Date().toISOString()
  };
  mockGuests.push(newGuest);
  saveGuests();
  logActivity(req, 'create', 'guest', newGuest.id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${newGuest.name} müşterisi eklendi`, { created: { name: newGuest.name, phone: newGuest.phone, idType: newGuest.idType, passportNo: newGuest.passportNo, source: newGuest.source } });
  res.json({ success: true, data: newGuest });
};

export const updateGuest = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockGuests.findIndex((g: MasterGuest) => g.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    return;
  }
  const oldState = {
    name: mockGuests[index].name,
    phone: mockGuests[index].phone,
    email: mockGuests[index].email,
    idType: (mockGuests[index] as any).idType || 'tc',
    passportNo: mockGuests[index].passportNo,
    country: mockGuests[index].country,
    notes: mockGuests[index].notes,
    source: (mockGuests[index] as any).source || 'manual'
  };
  const { name, phone, email, passportNo, idType, country, notes, source, forcePhoneDuplicate } = req.body;

  if (email !== undefined && email) {
    if (/[çÇğĞıİöÖşŞüÜ]/.test(email)) {
      res.status(400).json({ success: false, message: 'E-posta adresinde Türkçe karakter kullanılamaz!' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, message: 'Geçerli bir e-posta adresi giriniz!' });
      return;
    }
  }
  if (phone !== undefined) {
    if (!phone) {
      res.status(400).json({ success: false, message: 'Telefon numarası zorunludur!' });
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^90\d{10}$/.test(cleanPhone)) {
      res.status(400).json({ success: false, message: 'Geçerli bir telefon numarası giriniz!' });
      return;
    }
  }
  if (country !== undefined) {
    if (!country) {
      res.status(400).json({ success: false, message: 'Ülke seçimi zorunludur!' });
      return;
    }
  }
  if (phone !== undefined && !forcePhoneDuplicate) {
    const cleanPhone = phone.replace(/\D/g, '');
    const normalized = cleanPhone.replace(/^0/, '90');
    const existingPhone = mockGuests.find((g: MasterGuest) => {
      const gp = g.phone.replace(/\D/g, '').replace(/^0/, '90');
      return gp === normalized && g.id !== id;
    });
    if (existingPhone) {
      res.status(400).json({ success: false, message: 'Bu telefon numarası başka bir müşteriye kayıtlı!' });
      return;
    }
  }
  const resolvedIdType = idType === 'pasaport' ? 'pasaport' : 'tc';
  if (resolvedIdType === 'tc' && passportNo !== undefined && passportNo) {
    const tcError = validateTCKN(passportNo);
    if (tcError) {
      res.status(400).json({ success: false, message: tcError });
      return;
    }
  }
  if (passportNo !== undefined) {
    const existingPassport = mockGuests.find((g: MasterGuest) => g.passportNo === passportNo && g.id !== id);
    if (existingPassport) {
      res.status(400).json({ success: false, message: resolvedIdType === 'tc' ? 'Bu TC Kimlik numarası başka bir müşteriye kayıtlı!' : 'Bu pasaport numarası başka bir müşteriye kayıtlı!' });
      return;
    }
  }
  const validSources = ['vip_tur', 'rent_a_car', 'potansiyel', 'konaklama'];
  mockGuests[index] = {
    ...mockGuests[index],
    name: name !== undefined ? name.toUpperCase() : mockGuests[index].name,
    phone: phone !== undefined ? (() => {
      const cleaned = phone.replace(/\D/g, '');
      return cleaned ? `+${cleaned.replace(/^05/, '905')}` : '';
    })() : mockGuests[index].phone,
    email: email !== undefined ? email : mockGuests[index].email,
    idType: resolvedIdType,
    passportNo: passportNo !== undefined ? passportNo : mockGuests[index].passportNo,
    country: country !== undefined ? country : mockGuests[index].country,
    notes: notes !== undefined ? notes : mockGuests[index].notes,
    source: source !== undefined && validSources.includes(source) ? source : mockGuests[index].source
  };
  saveGuests();
  const updated = mockGuests[index];
  const changes: Record<string, { from: any; to: any }> = {};
  if (updated.name !== oldState.name) changes.name = { from: oldState.name, to: updated.name };
  if (updated.phone !== oldState.phone) changes.phone = { from: oldState.phone, to: updated.phone };
  if (updated.email !== oldState.email) changes.email = { from: oldState.email, to: updated.email };
  if (updated.idType !== oldState.idType) changes.idType = { from: oldState.idType, to: updated.idType };
  if (updated.passportNo !== oldState.passportNo) changes.passportNo = { from: oldState.passportNo, to: updated.passportNo };
  if (updated.country !== oldState.country) changes.country = { from: oldState.country, to: updated.country };
  if (updated.notes !== oldState.notes) changes.notes = { from: oldState.notes, to: updated.notes };
  if (updated.source !== oldState.source) changes.source = { from: oldState.source, to: updated.source };
  logActivity(req, 'update', 'guest', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${updated.name} müşterisi güncellendi`, { changes });
  res.json({ success: true, data: mockGuests[index] });
};

export const deleteGuest = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string);
  const index = mockGuests.findIndex((g: MasterGuest) => g.id === id);
  if (index === -1) {
    res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    return;
  }
  const deletedGuest = mockGuests[index];
  mockGuests.splice(index, 1);
  saveGuests();
  logActivity(req, 'delete', 'guest', id, `${(req as any).user?.name || 'Bilinmeyen'} tarafından ${deletedGuest.name} müşterisi silindi`, { deleted: { name: deletedGuest.name, phone: deletedGuest.phone } });
  res.json({ success: true });
};


