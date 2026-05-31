import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { toast } from 'sonner';
import { countries } from '../constants/countries';

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatPriceInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatDateTR(dateStr: string): string {
  if (!dateStr) return '-';
  if (dateStr.includes('.')) return dateStr;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

function addDays(dateStr: string, days: number): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function getPassengerCount(t: any): number {
  return 1;
}

function datesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  if (!startA || !endA || !startB || !endB) return false;
  return startA <= endB && endA >= startB;
}

function ActiveToursPage() {
  const [tours, setTours] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [tourPrograms, setTourPrograms] = useState<any[]>([]);
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    tourName: '', customerName: '', selectedGuestId: '', startDate: '', endDate: '',
    vehicleId: '', driverId: '', salePrice: '', cost: '', status: 'AKTİF',
    tourProgramId: ''
  });
  const [companionParticipants, setCompanionParticipants] = useState<{ key: number; customerId: number | null }[]>([]);
  const [manifestTour, setManifestTour] = useState<any>(null);
  const [manifestParticipants, setManifestParticipants] = useState<any[]>([]);
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });
  const [phoneDuplicateConfirm, setPhoneDuplicateConfirm] = useState<{
    show: boolean; guestName: string; guestPhone: string; onConfirm: () => void;
  }>({ show: false, guestName: '', guestPhone: '', onConfirm: () => {} });
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestFormMode, setGuestFormMode] = useState<'main' | 'companion'>('main');
  const [guestForm, setGuestForm] = useState({
    name: '', phone: '', email: '', passportNo: '', country: '', notes: ''
  });

  const loadData = () => {
    Promise.all([
      api.get('/tours'),
      api.get('/vehicles?type=vip'),
      api.get('/drivers'),
      api.get('/tour-programs'),
      api.get('/guests')
    ]).then(([toursRes, vehiclesRes, driversRes, programsRes, guestsRes]) => {
      setTours(Array.isArray(toursRes.data) ? toursRes.data : toursRes.data?.data || []);
      setVehicles(Array.isArray(vehiclesRes.data) ? vehiclesRes.data : vehiclesRes.data?.data || []);
      setDrivers(Array.isArray(driversRes.data) ? driversRes.data : driversRes.data?.data || []);
      setTourPrograms(Array.isArray(programsRes.data) ? programsRes.data : programsRes.data?.data || []);
      const guestData = Array.isArray(guestsRes.data) ? guestsRes.data : guestsRes.data?.data || [];
      setGuests(guestData);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleGuestSelect = (guestId: string) => {
    if (!guestId) {
      setForm(f => ({ ...f, selectedGuestId: '', customerName: '' }));
      setCompanionParticipants([]);
      return;
    }
    const guest = guests.find((g: any) => g.id === Number(guestId));
    if (!guest) return;
    setForm(f => ({
      ...f,
      selectedGuestId: guestId,
      customerName: guest.name,
    }));
    setCompanionParticipants([]);
  };

  const handleTourProgramChange = (programId: string) => {
    setForm(f => ({ ...f, tourProgramId: programId }));
    if (!programId) return;
    const program = tourPrograms.find((p: any) => p.id === Number(programId));
    if (!program) return;
    const updates: any = {
      tourName: program.name,
      salePrice: program.defaultSalePrice ? formatPriceInput(String(program.defaultSalePrice)) : '',
      cost: program.defaultCost ? formatPriceInput(String(program.defaultCost)) : '',
    };
    if (program.type === 'haftalik' && form.startDate) {
      updates.endDate = addDays(form.startDate, 7);
    }
    setForm(f => ({ ...f, ...updates }));
  };

  const handleStartDateChange = (date: string) => {
    setForm(f => ({ ...f, startDate: date }));
    if (date && form.tourProgramId) {
      const program = tourPrograms.find((p: any) => p.id === Number(form.tourProgramId));
      if (program?.type === 'haftalik') {
        setForm(f => ({ ...f, startDate: date, endDate: addDays(date, 7) }));
      }
    }
  };

  const addCompanionRow = () => {
    const newKey = Date.now() + Math.random();
    setCompanionParticipants(prev => [...prev, { key: newKey, customerId: null }]);
  };

  const updateCompanionRow = (key: number, customerId: number | null) => {
    setCompanionParticipants(prev =>
      prev.map(p => p.key === key ? { ...p, customerId } : p)
    );
  };

  const removeCompanionRow = (key: number) => {
    setCompanionParticipants(prev => prev.filter(p => p.key !== key));
  };

  const usedCompanionIds = (): number[] => {
    const ids: number[] = [];
    if (form.selectedGuestId) ids.push(Number(form.selectedGuestId));
    companionParticipants.forEach(p => {
      if (p.customerId) ids.push(p.customerId);
    });
    return ids;
  };

  const resetFormState = () => {
    setForm({
      tourName: '', customerName: '', selectedGuestId: '', startDate: '', endDate: '',
      vehicleId: '', driverId: '', salePrice: '', cost: '', status: 'AKTİF',
      tourProgramId: ''
    });
    setCompanionParticipants([]);
  };

  const handleSubmit = () => {
    if (!form.tourProgramId) {
      toast.warning('Lütfen bir tur programı seçin!');
      return;
    }
    if (!form.selectedGuestId || !form.vehicleId || !form.driverId || !form.salePrice) {
      toast.warning('Lütfen müşteri, araç, şoför ve satış fiyatını doldurun!');
      return;
    }
    const vehicle = vehicles.find(v => v.id === Number(form.vehicleId));
    const driver = drivers.find(d => d.id === Number(form.driverId));
    const allParticipantIds = [Number(form.selectedGuestId), ...companionParticipants.filter(p => p.customerId).map(p => p.customerId as number)];
    api.post('/tours', {
      tourName: form.tourName.toUpperCase() || `${form.customerName.toUpperCase()} TURU`,
      customerName: form.customerName.toUpperCase(),
      vehicleId: Number(form.vehicleId),
      vehiclePlate: vehicle?.plate || '',
      driverId: Number(form.driverId),
      driverName: driver?.name || '',
      startDate: form.startDate,
      endDate: form.endDate,
      salePrice: Number(form.salePrice.replace(/\D/g, '')) || 0,
      cost: Number(form.cost.replace(/\D/g, '')) || 0,
      status: form.status,
      tourProgramId: Number(form.tourProgramId),
      guestId: Number(form.selectedGuestId),
      participantIds: allParticipantIds
    }).then(() => {
      setShowForm(false);
      resetFormState();
      loadData();
      toast.success('Tur başarıyla eklendi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const hasTurkishChars = (v: string) => /[çÇğĞıİöÖşŞüÜ]/.test(v);

  const submitGuest = (forcePhoneDuplicate = false) => {
    const body: any = {
      name: guestForm.name,
      phone: guestForm.phone,
      email: guestForm.email,
      passportNo: guestForm.passportNo,
      country: guestForm.country,
      notes: guestForm.notes
    };
    if (forcePhoneDuplicate) body.forcePhoneDuplicate = true;
    api.post('/guests', body).then((res) => {
      const newGuest = res.data?.data || res.data;
      setShowGuestForm(false);
      setGuestForm({ name: '', phone: '', email: '', passportNo: '', country: '', notes: '' });
      setForm(f => ({
        ...f,
        selectedGuestId: String(newGuest.id),
        customerName: newGuest.name,
      }));
      setCompanionParticipants([]);
      loadData();
      toast.success('Müşteri eklendi ve tur için seçildi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const submitCompanionGuest = (forcePhoneDuplicate = false) => {
    const body: any = {
      name: guestForm.name,
      phone: guestForm.phone,
      email: guestForm.email,
      passportNo: guestForm.passportNo,
      country: guestForm.country,
      notes: guestForm.notes
    };
    if (forcePhoneDuplicate) body.forcePhoneDuplicate = true;
    api.post('/guests', body).then((res) => {
      const newGuest = res.data?.data || res.data;
      setShowGuestForm(false);
      setGuestForm({ name: '', phone: '', email: '', passportNo: '', country: '', notes: '' });
      const newKey = Date.now() + Math.random();
      setCompanionParticipants(prev => [...prev, { key: newKey, customerId: newGuest.id }]);
      loadData();
      toast.success('Refakatçi eklendi ve tura eklendi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const handleGuestSubmit = () => {
    if (!guestForm.name) {
      toast.warning('Müşteri adı zorunludur!');
      return;
    }
    if (hasTurkishChars(guestForm.email)) {
      toast.warning('E-posta adresinde Türkçe karakter kullanmayınız! (ç,ğ,ı,İ,ö,ş,ü)');
      return;
    }
    if (guestForm.phone) {
      const duplicatePhone = guests.find(g => g.phone === guestForm.phone);
      if (duplicatePhone) {
        setPhoneDuplicateConfirm({
          show: true,
          guestName: duplicatePhone.name,
          guestPhone: duplicatePhone.phone,
          onConfirm: () => {
            setPhoneDuplicateConfirm(c => ({ ...c, show: false }));
            submitGuest(true);
          }
        });
        return;
      }
    }
    if (guestForm.passportNo) {
      const duplicatePassport = guests.find(g => g.passportNo === guestForm.passportNo);
      if (duplicatePassport) {
        toast.warning('Bu TCKN/Pasaport numarası başka bir müşteriye kayıtlı!');
        return;
      }
    }
    submitGuest();
  };

  const handleCompanionGuestSubmit = () => {
    if (!guestForm.name) {
      toast.warning('Müşteri adı zorunludur!');
      return;
    }
    if (hasTurkishChars(guestForm.email)) {
      toast.warning('E-posta adresinde Türkçe karakter kullanmayınız! (ç,ğ,ı,İ,ö,ş,ü)');
      return;
    }
    if (guestForm.phone) {
      const duplicatePhone = guests.find(g => g.phone === guestForm.phone);
      if (duplicatePhone) {
        setPhoneDuplicateConfirm({
          show: true,
          guestName: duplicatePhone.name,
          guestPhone: duplicatePhone.phone,
          onConfirm: () => {
            setPhoneDuplicateConfirm(c => ({ ...c, show: false }));
            submitCompanionGuest(true);
          }
        });
        return;
      }
    }
    if (guestForm.passportNo) {
      const duplicatePassport = guests.find(g => g.passportNo === guestForm.passportNo);
      if (duplicatePassport) {
        toast.warning('Bu TCKN/Pasaport numarası başka bir müşteriye kayıtlı!');
        return;
      }
    }
    submitCompanionGuest();
  };

  const completeTour = (id: number) => {
    setConfirmAction({
      show: true, title: 'Tur Tamamla', message: 'Turu tamamlamak istediğinizden emin misiniz?',
      onConfirm: () => {
        setConfirmAction(c => ({ ...c, show: false }));
        api.put(`/tours/${id}`, { status: 'TAMAMLANDI' })
          .then(() => {
            loadData();
            toast.success('Tur tamamlandı');
          });
      }
    });
  };

  const showManifest = (t: any) => {
    setManifestTour(t);
    api.get(`/tours/${t.id}/participants`).then(res => {
      const participants = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setManifestParticipants(participants);
    }).catch(() => setManifestParticipants([]));
  };

  const getAvailableVehicles = () => {
    const selectable = vehicles.filter(v =>
      (v.status === 'MÜSAİT' || v.status === 'KİRALI') &&
      (!v.activeMaintenanceStatuses || v.activeMaintenanceStatuses.length === 0)
    );
    if (!form.startDate || !form.endDate) {
      return selectable.filter(v => v.status === 'MÜSAİT');
    }
    const busyIds = tours
      .filter((t: any) => t.status === 'AKTİF')
      .filter((t: any) => datesOverlap(t.startDate, t.endDate, form.startDate, form.endDate))
      .map((t: any) => t.vehicleId);
    return selectable.filter(v => v.status === 'MÜSAİT' && !busyIds.includes(v.id));
  };

  const getAvailableDrivers = () => {
    if (!form.startDate || !form.endDate) {
      return drivers;
    }
    const busyIds = tours
      .filter((t: any) => t.status === 'AKTİF')
      .filter((t: any) => datesOverlap(t.startDate, t.endDate, form.startDate, form.endDate))
      .map((t: any) => t.driverId);
    return drivers.filter((d: any) => !busyIds.includes(d.id));
  };

  const availableVehicles = getAvailableVehicles();
  const availableDrivers = getAvailableDrivers();

  const columns: Column<any>[] = [
    {
      key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
    {
      key: 'customer', title: 'Müşteri',
      render: (t: any) => (
        <div>
          <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{t.customerName}</div>
          <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight, marginTop: '2px' }}>
            {t.tourName} • {getPassengerCount(t)} kişi
          </div>
        </div>
      )
    },
    {
      key: 'dates', title: 'Tarih',
      render: (t: any) => (
        <div style={{ fontSize: theme.typography.small }}>
          <div>{formatDateTR(t.startDate)} → {formatDateTR(t.endDate)}</div>
        </div>
      )
    },
    {
      key: 'vehicle', title: 'Araç/Şoför',
      render: (t: any) => {
        const vehicle = vehicles.find(v => v.id === t.vehicleId);
        const driver = drivers.find(d => d.id === t.driverId);
        return (
          <div style={{ fontSize: theme.typography.small }}>
            <div style={{ fontWeight: 500 }}>{vehicle?.plate || t.vehiclePlate || '-'}</div>
            <div style={{ color: theme.colors.textLight }}>{driver?.name || t.driverName || '-'}</div>
          </div>
        );
      }
    },
    {
      key: 'salePrice', title: 'Satış',
      render: (t: any) => (
        <span style={{ fontWeight: 600, color: theme.colors.success }}>
          {formatTRY(t.salePrice)} ₺
        </span>
      )
    },
    {
      key: 'cost', title: 'Maliyet',
      render: (t: any) => (
        <span style={{ fontWeight: 600, color: theme.colors.danger }}>
          {formatTRY(t.cost)} ₺
        </span>
      )
    },
    {
      key: 'profit', title: 'Kar',
      render: (t: any) => {
        const profit = Number(t.profit || 0);
        return <span style={{ fontWeight: 700, color: profit >= 0 ? theme.colors.success : theme.colors.danger }}>₺{formatTRY(profit)}</span>;
      }
    },
    {
      key: 'status', title: 'Durum',
      render: (t: any) => (
        <StatusBadge
          status={t.status === 'AKTİF' ? 'success' : 'info'}
          text={t.status}
          size="sm"
        />
      )
    },
    {
      key: 'actions', title: 'İşlemler', width: '180px',
      render: (t: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="ghost" size="sm" onClick={() => showManifest(t)} title="Tur manifestosu">
            📋
          </Button>
          <Button variant="outline" size="sm" onClick={() => completeTour(t.id)}>
            Tamamla
          </Button>
        </div>
      )
    },
  ];

  const selectStyle: React.CSSProperties = {
    width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
    border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
    fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
    color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
    outline: 'none', boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            🌍 Aktif Turlar
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Devam eden turları görüntüleyin ve yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowForm(true)}>
          ➕ Yeni Tur Ekle
        </Button>
      </div>

      <Card padding="sm" noPadding>
        <Table
          columns={columns}
          data={tours.filter(t => t.status === 'AKTİF')}
          loading={loading}
          emptyText="Aktif tur bulunmuyor"
        />
      </Card>

      {/* Add Tour Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); resetFormState(); }}
        title="Yeni Tur Ekle"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); resetFormState(); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          {/* Tur Programı Seçici */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Tur Programı Seç <span style={{ color: theme.colors.danger }}>*</span>
            </label>
            <select
              value={form.tourProgramId}
              onChange={(e) => handleTourProgramChange(e.target.value)}
              style={{
                ...selectStyle,
                borderColor: !form.tourProgramId && showForm ? theme.colors.border : theme.colors.border,
              }}
            >
              <option value="">— Seçiniz —</option>
              {tourPrograms.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.type === 'gunluk' ? 'Günlük' : p.type === 'haftalik' ? 'Haftalık' : 'Özel'}) - {formatTRY(p.defaultSalePrice)} ₺
                </option>
              ))}
            </select>
          </div>

          {/* Müşteri Seç */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Müşteri Seç *
            </label>
            <select
              value={form.selectedGuestId}
              onChange={(e) => handleGuestSelect(e.target.value)}
              style={selectStyle}
            >
              <option value="">— Müşteri Seçiniz —</option>
              {guests.map((g: any) => (
                <option key={g.id} value={g.id}>{g.name} {g.phone ? `(${g.phone})` : ''}</option>
              ))}
            </select>
            <div style={{ marginTop: theme.spacing.xs, textAlign: 'right' }}>
              <span
                onClick={() => { setGuestForm({ name: '', phone: '', email: '', passportNo: '', country: '', notes: '' }); setGuestFormMode('main'); setShowGuestForm(true); }}
                style={{ color: theme.colors.primary, cursor: 'pointer', fontSize: theme.typography.small, fontWeight: 500 }}
              >
                + Müşteri Ekle
              </span>
            </div>
          </div>

          {/* Participants / Refakatçiler */}
          {form.selectedGuestId && (
            <div style={{ gridColumn: '1 / -1', padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.sm }}>
                <label style={{ fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary }}>
                  Katılımcılar / Refakatçiler
                </label>
                <Button variant="outline" size="sm" onClick={addCompanionRow}>
                  ➕ Refakatçi Ekle
                </Button>
              </div>

              {companionParticipants.length === 0 && (
                <p style={{ margin: 0, fontSize: theme.typography.small, color: theme.colors.textLight, fontStyle: 'italic' }}>
                  Refakatçi eklenmemiş. "Refakatçi Ekle" butonunu kullanarak bu tura refakatçi ekleyebilirsiniz.
                </p>
              )}

              {companionParticipants.map((cp) => {
                const availableGuests = guests.filter((g: any) => !usedCompanionIds().includes(g.id) || cp.customerId === g.id);
                return (
                  <div key={cp.key} style={{ display: 'flex', gap: theme.spacing.sm, alignItems: 'center', marginBottom: theme.spacing.sm }}>
                    <div style={{ flex: 1 }}>
                      <select
                        value={cp.customerId !== null ? String(cp.customerId) : ''}
                        onChange={(e) => updateCompanionRow(cp.key, e.target.value ? Number(e.target.value) : null)}
                        style={selectStyle}
                      >
                        <option value="">— Refakatçi Seçiniz —</option>
                        {availableGuests.map((g: any) => (
                          <option key={g.id} value={g.id}>{g.name} {g.phone ? `(${g.phone})` : ''}</option>
                        ))}
                      </select>
                    </div>
                    <span
                      onClick={() => { setGuestForm({ name: '', phone: '', email: '', passportNo: '', country: '', notes: '' }); setGuestFormMode('companion'); setShowGuestForm(true); }}
                      style={{ color: theme.colors.primary, cursor: 'pointer', fontSize: theme.typography.small, fontWeight: 500, whiteSpace: 'nowrap' }}
                    >
                      + Yeni Müşteri
                    </span>
                    <button
                      onClick={() => removeCompanionRow(cp.key)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.colors.danger, fontSize: '18px', padding: '0 4px' }}
                      title="Refakatçiyi kaldır"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <Input
            label="Tur Adı"
            value={form.tourName}
            onChange={(e) => setForm({ ...form, tourName: e.target.value })}
            placeholder="Örn: ANTALYA VIP TUR"
          />
          <Input
            label="Başlangıç Tarihi"
            type="date"
            value={form.startDate}
            onChange={(e) => handleStartDateChange(e.target.value)}
          />
          <Input
            label="Bitiş Tarihi"
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Araç *
            </label>
            <select
              value={form.vehicleId}
              onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
              style={selectStyle}
            >
              <option value="">Seçiniz</option>
              {availableVehicles.map(v => (
                <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>
              ))}
            </select>
            {form.startDate && form.endDate && availableVehicles.length === 0 && (
              <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.danger }}>
                Seçilen tarihlerde müsait araç bulunmamaktadır.
              </p>
            )}
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Şoför *
            </label>
            <select
              value={form.driverId}
              onChange={(e) => setForm({ ...form, driverId: e.target.value })}
              style={selectStyle}
            >
              <option value="">Seçiniz</option>
              {availableDrivers.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {form.startDate && form.endDate && availableDrivers.length === 0 && (
              <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.danger }}>
                Seçilen tarihlerde müsait şoför bulunmamaktadır.
              </p>
            )}
          </div>
          <Input
            label="Satış Fiyatı (₺) *"
            value={form.salePrice}
            onChange={(e) => setForm({ ...form, salePrice: formatPriceInput(e.target.value) })}
            placeholder="0"
          />
          <Input
            label="Maliyet (₺)"
            value={form.cost}
            onChange={(e) => setForm({ ...form, cost: formatPriceInput(e.target.value) })}
            placeholder="0"
          />
        </div>
        {form.tourProgramId && tourPrograms.find((p: any) => p.id === Number(form.tourProgramId))?.type === 'haftalik' && (
          <div style={{
            marginTop: theme.spacing.sm, padding: theme.spacing.sm,
            background: `${theme.colors.warning}15`, borderRadius: theme.borderRadius.md,
            border: `1px solid ${theme.colors.warning}`,
            fontSize: theme.typography.small, color: theme.colors.textPrimary,
          }}>
            💡 Haftalık tur programı seçildi. Bitiş tarihi, başlangıç tarihinden itibaren 7 gün sonrasına otomatik ayarlanır.
          </div>
        )}
      </Modal>

      {/* Quick Add Customer / Companion Modal */}
      <Modal
        isOpen={showGuestForm}
        onClose={() => { setShowGuestForm(false); setGuestForm({ name: '', phone: '', email: '', passportNo: '', country: '', notes: '' }); }}
        title={guestFormMode === 'companion' ? 'Yeni Refakatçi Ekle' : 'Yeni Müşteri Ekle'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowGuestForm(false); setGuestForm({ name: '', phone: '', email: '', passportNo: '', country: '', notes: '' }); }}>İptal</Button>
            <Button variant="primary" onClick={guestFormMode === 'companion' ? handleCompanionGuestSubmit : handleGuestSubmit}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Ad Soyad *" value={guestForm.name} onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })} placeholder="Ad soyad girin" />
          <Input label="Telefon" value={guestForm.phone} onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value.replace(/\D/g, '') })} placeholder="05XX XXX XX XX" />
          <Input label="E-posta" value={guestForm.email} onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })} placeholder="ornek@email.com" />
          <Input label="TC / Pasaport No" value={guestForm.passportNo} onChange={(e) => setGuestForm({ ...guestForm, passportNo: e.target.value })} placeholder="TCKN veya pasaport no" />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Ülke
            </label>
            <select
              value={guestForm.country}
              onChange={(e) => setGuestForm({ ...guestForm, country: e.target.value })}
              style={selectStyle}
            >
              <option value="">Seçiniz</option>
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginTop: theme.spacing.md }}>
          <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
            Özel Notlar / Hassasiyetler
          </label>
          <textarea
            value={guestForm.notes}
            onChange={(e) => setGuestForm({ ...guestForm, notes: e.target.value })}
            placeholder="Gıda alerjileri, sağlık durumları, özel istekler..."
            rows={4}
            style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
              border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
              fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
              outline: 'none', boxSizing: 'border-box', resize: 'vertical',
              lineHeight: 1.6
            }}
          />
        </div>
      </Modal>

      {/* Tour Manifest Modal */}
      <Modal
        isOpen={!!manifestTour}
        onClose={() => setManifestTour(null)}
        title={`🚐 Tur Manifestosu - ${manifestTour?.tourName || ''}`}
        size="lg"
      >
        {manifestTour && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md, paddingBottom: theme.spacing.md, borderBottom: `1px solid ${theme.colors.border}` }}>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>MÜŞTERİ</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, fontWeight: 600 }}>{manifestTour.customerName}</p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>TUR ADI</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>{manifestTour.tourName}</p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>TARİH</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>{formatDateTR(manifestTour.startDate)} → {formatDateTR(manifestTour.endDate)}</p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>DURUM</p>
                <div style={{ marginTop: theme.spacing.xs }}>
                  <StatusBadge status={manifestTour.status === 'AKTİF' ? 'success' : 'info'} text={manifestTour.status} size="sm" />
                </div>
              </div>
            </div>

            {/* Özel Notlar / Hassasiyetler - CRITICAL */}
            {guests.find((g: any) => g.id === manifestTour.guestId)?.notes && (
              <div style={{
                padding: theme.spacing.md,
                background: `${theme.colors.danger}08`,
                borderRadius: theme.borderRadius.md,
                border: `2px solid ${theme.colors.danger}`,
                borderLeft: `6px solid ${theme.colors.danger}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
                  <span style={{ fontSize: '20px' }}>⚠️</span>
                  <strong style={{ color: theme.colors.danger, fontSize: theme.typography.body }}>
                    KRİTİK HASSASİYETLER - {manifestTour.customerName}
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textPrimary, whiteSpace: 'pre-wrap', lineHeight: 1.6, fontWeight: 500 }}>
                  {guests.find((g: any) => g.id === manifestTour.guestId)?.notes}
                </p>
              </div>
            )}

            {/* Katılımcılar */}
            {manifestParticipants.length > 0 && (
              <div>
                <h4 style={{ margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.body, color: theme.colors.textSecondary }}>
                  👥 Katılımcılar ({manifestParticipants.length} kişi)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
                  {manifestParticipants.map((p: any) => {
                    const customer = guests.find((g: any) => g.id === p.customerId);
                    return (
                      <div key={p.id} style={{
                        padding: theme.spacing.md,
                        borderRadius: theme.borderRadius.md,
                        background: theme.colors.surface,
                        border: `1px solid ${theme.colors.border}`,
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <strong style={{ color: theme.colors.textPrimary }}>{customer?.name || '—'}</strong>
                            <span style={{ marginLeft: theme.spacing.sm, fontSize: theme.typography.small, color: theme.colors.textLight }}>
                              ({p.role === 'main' ? 'Ana Katılımcı' : 'Beraberindeki'})
                            </span>
                          </div>
                          {customer?.phone && (
                            <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight, fontFamily: theme.typography.fontFamilyMono }}>
                              {customer.phone}
                            </span>
                          )}
                        </div>
                        {customer?.notes && (
                          <div style={{
                            marginTop: theme.spacing.sm, padding: theme.spacing.sm,
                            background: `${theme.colors.warning}10`, borderRadius: theme.borderRadius.sm,
                            borderLeft: `4px solid ${theme.colors.warning}`,
                            fontSize: theme.typography.small, color: theme.colors.textPrimary,
                            fontWeight: 500
                          }}>
                            ⚠ {customer.notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Araç ve Şoför Bilgisi */}
            <div style={{
              padding: theme.spacing.md, borderRadius: theme.borderRadius.md,
              background: `${theme.colors.primary}08`, border: `1px solid ${theme.colors.primary}30`,
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
                <div>
                  <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>ARAÇ</p>
                  <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, fontWeight: 600 }}>
                    {vehicles.find((v: any) => v.id === manifestTour.vehicleId)?.plate || manifestTour.vehiclePlate || '-'}
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>ŞOFÖR</p>
                  <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, fontWeight: 600 }}>
                    {drivers.find((d: any) => d.id === manifestTour.driverId)?.name || manifestTour.driverName || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={confirmAction.show}
        title={confirmAction.title}
        message={confirmAction.message}
        confirmText="Evet"
        cancelText="İptal"
        onConfirm={confirmAction.onConfirm}
        onCancel={() => setConfirmAction(c => ({ ...c, show: false }))}
      />
      <ConfirmModal
        isOpen={phoneDuplicateConfirm.show}
        title="Telefon Numarası Uyarısı"
        message={`${phoneDuplicateConfirm.guestPhone} numarası "${phoneDuplicateConfirm.guestName}" müşterisine kayıtlıdır. Yine de kaydetmek istiyor musunuz?`}
        confirmText="Evet, Kaydet"
        cancelText="İptal"
        variant="outline"
        onConfirm={phoneDuplicateConfirm.onConfirm}
        onCancel={() => setPhoneDuplicateConfirm(c => ({ ...c, show: false }))}
      />
    </div>
  );
}

export default ActiveToursPage;
