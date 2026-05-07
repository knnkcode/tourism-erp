import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { ConfirmModal, AlertModal } from '../components/ui/ConfirmModal';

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
  let count = 1;
  if (t.companionIds && Array.isArray(t.companionIds)) {
    count += t.companionIds.length;
  }
  return count;
}

function ActiveToursPage() {
  const [tours, setTours] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [tourPrograms, setTourPrograms] = useState<any[]>([]);
  const [guests, setGuests] = useState<any[]>([]);
  const [allCompanions, setAllCompanions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    tourName: '', customerName: '', selectedGuestId: '', startDate: '', endDate: '',
    vehicleId: '', driverId: '', salePrice: '', cost: '', status: 'AKTİF',
    tourProgramId: '', companionIds: [] as number[]
  });
  const [manifestTour, setManifestTour] = useState<any>(null);
  const [manifestData, setManifestData] = useState<any>({ guest: null, companions: [] });
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });
  const [alert, setAlert] = useState<{ show: boolean; title: string; message: string }>({ show: false, title: '', message: '' });

  const loadData = () => {
    Promise.all([
      api.get('/tours'),
      api.get('/vehicles'),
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
      guestData.forEach((g: any) => {
        api.get(`/guests/${g.id}/companions`).then(res => {
          setAllCompanions(prev => [...prev, ...(Array.isArray(res.data) ? res.data : res.data?.data || [])]);
        });
      });
    }).catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleGuestSelect = (guestId: string) => {
    setForm(f => ({ ...f, selectedGuestId: guestId }));
    if (!guestId) return;
    const guest = guests.find((g: any) => g.id === Number(guestId));
    if (!guest) return;
    api.get(`/guests/${guest.id}/companions`).then(res => {
      const comps = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setForm(f => ({
        ...f,
        selectedGuestId: guestId,
        customerName: guest.name,
        companionIds: comps.map((c: any) => c.id)
      }));
    });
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

  const handleSubmit = () => {
    if (!form.selectedGuestId || !form.vehicleId || !form.driverId || !form.salePrice) {
      setAlert({ show: true, title: 'Uyarı', message: 'Lütfen müşteri, araç, şoför ve satış fiyatını doldurun!' });
      return;
    }
    const vehicle = vehicles.find(v => v.id === Number(form.vehicleId));
    const driver = drivers.find(d => d.id === Number(form.driverId));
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
      tourProgramId: form.tourProgramId ? Number(form.tourProgramId) : undefined,
      guestId: Number(form.selectedGuestId),
      companionIds: form.companionIds.length > 0 ? form.companionIds : undefined
    }).then(() => {
      setShowForm(false);
      setForm({
        tourName: '', customerName: '', selectedGuestId: '', startDate: '', endDate: '',
        vehicleId: '', driverId: '', salePrice: '', cost: '', status: 'AKTİF',
        tourProgramId: '', companionIds: []
      });
      loadData();
      setToast({ show: true, message: 'Tur başarıyla eklendi' });
      setTimeout(() => setToast({ show: false, message: '' }), 3000);
    }).catch(err => setAlert({ show: true, title: 'Hata', message: 'Hata: ' + (err.response?.data?.message || err.message) }));
  };

  const completeTour = (id: number) => {
    setConfirmAction({
      show: true, title: 'Tur Tamamla', message: 'Turu tamamlamak istediğinizden emin misiniz?',
      onConfirm: () => {
        setConfirmAction(c => ({ ...c, show: false }));
        api.put(`/tours/${id}`, { status: 'TAMAMLANDI' })
          .then(() => {
            loadData();
            setToast({ show: true, message: 'Tur tamamlandı' });
            setTimeout(() => setToast({ show: false, message: '' }), 3000);
          });
      }
    });
  };

  const showManifest = (t: any) => {
    setManifestTour(t);
    const guest = guests.find((g: any) => g.id === t.guestId);
    const comps = t.companionIds && Array.isArray(t.companionIds)
      ? allCompanions.filter((c: any) => t.companionIds.includes(c.id))
      : [];
    setManifestData({ guest, companions: comps });
  };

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
        onClose={() => setShowForm(false)}
        title="Yeni Tur Ekle"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          {/* Tur Programı Seçici */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Tur Programı Seç (Opsiyonel)
            </label>
            <select
              value={form.tourProgramId}
              onChange={(e) => handleTourProgramChange(e.target.value)}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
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
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">— Müşteri Seçiniz —</option>
              {guests.map((g: any) => (
                <option key={g.id} value={g.id}>{g.name} {g.phone ? `(${g.phone})` : ''}</option>
              ))}
            </select>
          </div>

          {form.selectedGuestId && form.companionIds.length > 0 && (
            <div style={{ gridColumn: '1 / -1', padding: theme.spacing.sm, background: `${theme.colors.info}10`, borderRadius: theme.borderRadius.md, fontSize: theme.typography.small, color: theme.colors.textPrimary }}>
              👥 <strong>{form.customerName}</strong> + {form.companionIds.length} refakatçi otomatik eklendi.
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
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {vehicles.filter(v => v.status === 'MÜSAİT').map(v => (
                <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Şoför *
            </label>
            <select
              value={form.driverId}
              onChange={(e) => setForm({ ...form, driverId: e.target.value })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {drivers.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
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
            {manifestData.guest && manifestData.guest.notes && (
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
                    KRİTİK HASSASİYETLER - {manifestData.guest.name}
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textPrimary, whiteSpace: 'pre-wrap', lineHeight: 1.6, fontWeight: 500 }}>
                  {manifestData.guest.notes}
                </p>
              </div>
            )}

            {/* Refakatçiler ve Notları */}
            {manifestData.companions.length > 0 && (
              <div>
                <h4 style={{ margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.body, color: theme.colors.textSecondary }}>
                  👥 Refakatçiler ({manifestData.companions.length} kişi)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
                  {manifestData.companions.map((c: any) => (
                    <div key={c.id} style={{
                      padding: theme.spacing.md,
                      borderRadius: theme.borderRadius.md,
                      background: theme.colors.surface,
                      border: `1px solid ${theme.colors.border}`,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong style={{ color: theme.colors.textPrimary }}>{c.name}</strong>
                          {c.relationship && (
                            <span style={{ marginLeft: theme.spacing.sm, fontSize: theme.typography.small, color: theme.colors.textLight }}>
                              ({c.relationship})
                            </span>
                          )}
                        </div>
                        {c.birthDate && (
                          <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>
                            Doğum: {formatDateTR(c.birthDate)}
                          </span>
                        )}
                      </div>
                      {c.notes && (
                        <div style={{
                          marginTop: theme.spacing.sm, padding: theme.spacing.sm,
                          background: `${theme.colors.warning}10`, borderRadius: theme.borderRadius.sm,
                          borderLeft: `4px solid ${theme.colors.warning}`,
                          fontSize: theme.typography.small, color: theme.colors.textPrimary,
                          fontWeight: 500
                        }}>
                          ⚠ {c.notes}
                        </div>
                      )}
                    </div>
                  ))}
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

      {toast.show && (
        <div style={{
          position: 'fixed', bottom: theme.spacing.lg, right: theme.spacing.lg,
          padding: `${theme.spacing.md} ${theme.spacing.lg}`,
          backgroundColor: theme.colors.success, color: theme.colors.white,
          borderRadius: theme.borderRadius.md, boxShadow: theme.shadows.lg,
          zIndex: theme.zIndex.tooltip, animation: 'fadeIn 0.3s ease',
          fontSize: theme.typography.body, fontWeight: 500,
        }}>
          ✅ {toast.message}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmAction.show}
        title={confirmAction.title}
        message={confirmAction.message}
        confirmText="Evet"
        cancelText="İptal"
        onConfirm={confirmAction.onConfirm}
        onCancel={() => setConfirmAction(c => ({ ...c, show: false }))}
      />
      <AlertModal
        isOpen={alert.show}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, show: false }))}
      />
    </div>
  );
}

export default ActiveToursPage;
