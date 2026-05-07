import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { ConfirmModal, AlertModal } from '../components/ui/ConfirmModal';
import { Vehicle } from '../types';

const carBrands: Record<string, string[]> = {
  'AUDI': ['A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron'],
  'BMW': ['1 Serisi', '2 Serisi', '3 Serisi', '4 Serisi', '5 Serisi', '7 Serisi', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'i3', 'i8'],
  'FIAT': ['500', '500L', '500X', 'Albea', 'Bravo', 'Doblo', 'Egea', 'Fiorino', 'Linea', 'Panda', 'Punto', 'Tipo'],
  'FORD': ['B-Max', 'C-Max', 'EcoSport', 'Focus', 'Kuga', 'Mondeo', 'Puma', 'Ranger', 'Transit'],
  'HYUNDAI': ['Accent', 'Creta', 'Elantra', 'i20', 'i30', 'Kona', 'Santa Fe', 'Tucson'],
  'MERCEDES': ['A-Serisi', 'B-Serisi', 'C-Serisi', 'E-Serisi', 'GLA', 'GLC', 'Vito', 'Sprinter'],
  'RENAULT': ['Captur', 'Clio', 'Duster', 'Kadjar', 'Kangoo', 'Megane', 'Symbol', 'Talisman'],
  'TOYOTA': ['Auris', 'Corolla', 'C-HR', 'Hilux', 'RAV4', 'Yaris'],
  'VOLKSWAGEN': ['Caddy', 'Golf', 'Passat', 'Polo', 'Tiguan', 'Touareg', 'Transporter'],
};

const carBrandsList = Object.keys(carBrands).sort();

function formatPlate(value: string): string {
  const cleaned = value.toUpperCase().replace(/[^0-9A-Z]/g, '');
  let city = '';
  let rest = '';
  for (let i = 0; i < cleaned.length; i++) {
    if (i < 2 && /[0-9]/.test(cleaned[i])) city += cleaned[i];
    else rest += cleaned[i];
  }
  let letters = '';
  let digits = '';
  for (const ch of rest) {
    if (/[A-Z]/.test(ch) && digits.length === 0 && letters.length < 3) letters += ch;
    else if (/[0-9]/.test(ch) && letters.length > 0 && digits.length < 4) digits += ch;
  }
  let result = city;
  if (letters) result += ' ' + letters;
  if (digits) result += ' ' + digits;
  return result;
}

function isValidPlate(plate: string): boolean {
  return [/^\d{2} [A-Z]{1} \d{4}$/, /^\d{2} [A-Z]{2} \d{4}$/, /^\d{2} [A-Z]{2} \d{3}$/, /^\d{2} [A-Z]{3} \d{2}$/]
    .some(p => p.test(plate));
}

function formatKm(value: string): string {
  const num = value.replace(/\D/g, '');
  if (!num) return '';
  return Number(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatVin(value: string): string {
  return value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '').slice(0, 17);
}

function isValidVin(vin: string): boolean {
  return vin === '' || /^[A-HJ-NPR-Z0-9]{17}$/.test(vin);
}

function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState<Vehicle | null>(null);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number | null }>({ show: false, id: null });
  const [alert, setAlert] = useState<{ show: boolean; title: string; message: string }>({ show: false, title: '', message: '' });
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [statusDropdown, setStatusDropdown] = useState<number | null>(null);
  const [statusUpdating, setStatusUpdating] = useState<number | null>(null);
  const badgeRefs = useRef<Record<number, HTMLSpanElement | null>>({});

  useEffect(() => {
    if (statusDropdown !== null) {
      const close = () => setStatusDropdown(null);
      document.addEventListener('click', close);
      return () => document.removeEventListener('click', close);
    }
  }, [statusDropdown]);

  const handleStatusChange = (vehicleId: number, newStatus: string) => {
    setStatusDropdown(null);
    setStatusUpdating(vehicleId);
    api.put(`/vehicles/${vehicleId}`, { status: newStatus })
      .then(() => {
        setVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, status: newStatus } : v));
        setToast({ show: true, message: `Durum güncellendi: ${newStatus}` });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
      })
      .catch(() => {
        setAlert({ show: true, title: 'Hata', message: 'Durum güncellenemedi!' });
      })
      .finally(() => setStatusUpdating(null));
  };
  const [form, setForm] = useState({
    plate: '', brand: '', model: '', segment: '', fuelType: '', year: '',
    ownerName: '', driverName: '', isOzmal: '', km: '', insuranceStartDate: '', vin: ''
  });

  const resetForm = () => setForm({
    plate: '', brand: '', model: '', segment: '', fuelType: '', year: '',
    ownerName: '', driverName: '', isOzmal: '', km: '', insuranceStartDate: '', vin: ''
  });

  const loadVehicles = () => {
    api.get('/vehicles')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setVehicles(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadVehicles(); }, []);

  const handleDelete = (id: number) => setDeleteConfirm({ show: true, id });

  const confirmDelete = () => {
    if (!deleteConfirm.id) return;
    api.delete(`/vehicles/${deleteConfirm.id}`)
      .then(() => {
        loadVehicles();
        setToast({ show: true, message: 'Araç başarıyla silindi' });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
      });
    setDeleteConfirm({ show: false, id: null });
  };

  const handleSubmit = () => {
    if (!form.plate || !form.brand || !form.model || !form.segment || !form.fuelType || !form.year) {
      setAlert({ show: true, title: 'Uyarı', message: 'Lütfen tüm zorunlu alanları doldurun!' });
      return;
    }
    const formattedPlate = formatPlate(form.plate);
    if (!isValidPlate(formattedPlate)) {
      setAlert({ show: true, title: 'Uyarı', message: 'Geçersiz plaka formatı! Örn: 34 AB 123, 06 ABC 12' });
      return;
    }
    if (!isValidVin(form.vin)) {
      setAlert({ show: true, title: 'Uyarı', message: 'Şasi numarası 17 haneli olmalı ve I, O, Q harfleri içermemelidir!' });
      return;
    }
    const kmValue = form.km ? parseInt(form.km.replace(/\D/g, '') || '0') : 0;
    const submitData = {
      plate: formattedPlate,
      brand: form.brand,
      model: form.model.toUpperCase(),
      segment: form.segment,
      fuelType: form.fuelType,
      year: parseInt(form.year),
      ownerName: form.ownerName.toUpperCase(),
      driverName: form.driverName ? form.driverName.toUpperCase() : '',
      isOzmal: form.isOzmal === 'yes' ? 'yes' : '',
      km: kmValue,
      insuranceStartDate: form.insuranceStartDate,
      vin: form.vin,
    };
    const apiCall = editingVehicle
      ? api.put(`/vehicles/${editingVehicle.id}`, submitData)
      : api.post('/vehicles', submitData);
    apiCall.then(() => {
        setShowForm(false);
        setEditingVehicle(null);
        resetForm();
        loadVehicles();
        setToast({ show: true, message: editingVehicle ? 'Araç başarıyla güncellendi' : 'Araç başarıyla eklendi' });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
      })
      .catch(err => setAlert({ show: true, title: 'Uyarı', message: 'Hata: ' + (err.response?.data?.message || err.message) }));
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
      key: 'plate', title: 'Plaka',
      render: (v: any) => (
        <span
          onClick={() => setShowInfoModal(v)}
          style={{
            fontFamily: theme.typography.fontFamilyMono, fontWeight: 700, fontSize: theme.typography.body,
            background: theme.colors.primary, color: theme.colors.white,
            padding: '4px 12px', borderRadius: theme.borderRadius.sm, letterSpacing: '1px',
            cursor: 'pointer', display: 'inline-block',
            transition: `opacity ${theme.transitions.fast}`,
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.85'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
        >
          {v.plate}
        </span>
      )
    },
    {
      key: 'brand', title: 'Marka',
      render: (v: any) => (
        <span style={{ fontWeight: 600, color: theme.colors.textPrimary }}>
          {v.brand}
        </span>
      )
    },
    {
      key: 'model', title: 'Model',
      render: (v: any) => (
        <span style={{ color: theme.colors.textPrimary }}>
          {v.model}
        </span>
      )
    },
    {
      key: 'year', title: 'Yıl', width: '80px',
      render: (v: any) => (
        <span style={{ color: theme.colors.textSecondary }}>
          {v.year}
        </span>
      )
    },
    {
      key: 'status', title: 'Durum',
      render: (v: any) => {
        const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
          'MÜSAİT': 'success', 'KİRALI': 'danger', 'BAKIMDA': 'warning', 'PASİF': 'default'
        };
        const statusLabels: Record<string, string> = {
          'MÜSAİT': 'Müsait', 'KİRALI': 'Meşgul', 'BAKIMDA': 'Bakımda', 'PASİF': 'Pasif'
        };
        const isUpdating = statusUpdating === v.id;
        const isOpen = statusDropdown === v.id;
        return (
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <span
              ref={el => { badgeRefs.current[v.id] = el; }}
              onClick={(e) => { e.stopPropagation(); if (!isUpdating) setStatusDropdown(isOpen ? null : v.id); }}
              style={{ cursor: isUpdating ? 'wait' : 'pointer', opacity: isUpdating ? 0.7 : 1 }}
            >
              <StatusBadge status={statusColors[v.status] || 'default'} text={statusLabels[v.status] || v.status} size="sm" />
            </span>
            {isUpdating && <span style={{ marginLeft: '4px', fontSize: '12px', animation: 'spin 0.8s linear infinite', display: 'inline-block' }}>⟳</span>}
            {isOpen && badgeRefs.current[v.id] && createPortal(
              <div style={{
                position: 'fixed',
                top: (badgeRefs.current[v.id]?.getBoundingClientRect().bottom || 0) + 4,
                left: (badgeRefs.current[v.id]?.getBoundingClientRect().left || 0),
                background: theme.colors.cardBackground, borderRadius: theme.borderRadius.md,
                boxShadow: theme.shadows.lg, border: `1px solid ${theme.colors.border}`,
                zIndex: 2147483647, minWidth: '140px', overflow: 'hidden',
              }}>
                {['MÜSAİT', 'KİRALI', 'BAKIMDA', 'PASİF'].map(s => (
                  <div
                    key={s}
                    onClick={(e) => { e.stopPropagation(); handleStatusChange(v.id, s); }}
                    style={{
                      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                      cursor: 'pointer', fontSize: theme.typography.small,
                      color: v.status === s ? theme.colors.primary : theme.colors.textPrimary,
                      fontWeight: v.status === s ? 600 : 400,
                      background: v.status === s ? `${theme.colors.primary}10` : 'transparent',
                      display: 'flex', alignItems: 'center', gap: theme.spacing.sm,
                      transition: `background ${theme.transitions.fast}`,
                      borderBottom: `1px solid ${theme.colors.border}`,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = theme.colors.surface; }}
                    onMouseLeave={e => { e.currentTarget.style.background = v.status === s ? `${theme.colors.primary}10` : 'transparent'; }}
                  >
                    <span style={{
                      width: '8px', height: '8px', borderRadius: '50%',
                      background: s === 'MÜSAİT' ? theme.colors.success : s === 'KİRALI' ? theme.colors.danger : s === 'BAKIMDA' ? theme.colors.warning : theme.colors.textLight,
                      display: 'inline-block',
                    }} />
                    {statusLabels[s]}
                  </div>
                ))}
              </div>,
              document.body
            )}
          </div>
        );
      }
    },
    {
      key: 'actions', title: 'İşlemler', width: '160px',
      render: (v: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="ghost" size="sm" onClick={() => setShowInfoModal(v)}>
            ℹ️
          </Button>
          <Button variant="ghost" size="sm" onClick={() => {
            setEditingVehicle(v);
            setForm({
              plate: v.plate || '', brand: v.brand || '', model: v.model || '',
              segment: v.segment || '', fuelType: v.fuelType || '', year: v.year?.toString() || '',
              ownerName: v.ownerName || '',
              driverName: v.driverName || '', isOzmal: v.isOzmal || '',
              km: v.km?.toString() || '', insuranceStartDate: v.insuranceStartDate || '', vin: v.vin || ''
            });
            setShowForm(true);
          }}>
            ✏️
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(v.id)}>🗑️</Button>
        </div>
      )
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            🚐 Araç Yönetimi
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Filodaki tüm araçları görüntüleyin ve yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => { setEditingVehicle(null); resetForm(); setShowForm(true); }}>
          ➕ Yeni Araç Ekle
        </Button>
      </div>

      {/* Vehicle Table */}
      <Card padding="sm" noPadding>
        <Table
          columns={columns}
          data={vehicles}
          loading={loading}
          emptyText="Henüz araç eklenmemiş"
        />
      </Card>

      {/* Add/Edit Vehicle Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingVehicle(null); resetForm(); }}
        title={editingVehicle ? 'Araç Düzenle' : 'Yeni Araç Ekle'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditingVehicle(null); resetForm(); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingVehicle ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input
            label="Plaka *"
            value={form.plate}
            onChange={(e) => setForm({ ...form, plate: formatPlate(e.target.value) })}
            placeholder="Örn: 34 ABC 123"
            maxLength={11}
          />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Marka *
            </label>
            <select
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value, model: '' })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {carBrandsList.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Model *
            </label>
            <select
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              disabled={!form.brand}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {form.brand && carBrands[form.brand]?.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Segment *
            </label>
            <select
              value={form.segment}
              onChange={(e) => setForm({ ...form, segment: e.target.value })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="EKONOMİ">Ekonomik</option>
              <option value="ORTA">Orta</option>
              <option value="PREMIUM">Lüks</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Yakıt Tipi *
            </label>
            <select
              value={form.fuelType}
              onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="BENZİN">Benzin</option>
              <option value="DİZEL">Dizel</option>
              <option value="BENZİN">LPG</option>
              <option value="HYBRID">Hibrit</option>
              <option value="ELEKTRİK">Elektrik</option>
            </select>
          </div>
          <Input
            label="Yıl *"
            type="number"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: e.target.value })}
            placeholder="2024"
          />
          <Input
            label="Km *"
            value={form.km}
            onChange={(e) => setForm({ ...form, km: formatKm(e.target.value) })}
            placeholder="0"
          />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Özmal mı? *
            </label>
            <select
              value={form.isOzmal}
              onChange={(e) => setForm({ ...form, isOzmal: e.target.value })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="yes">Evet</option>
              <option value="no">Hayır</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: theme.spacing.md }}>
          <Input
            label="Şasi No (VIN)"
            value={form.vin}
            onChange={(e) => setForm({ ...form, vin: formatVin(e.target.value) })}
            placeholder="17 haneli şasi numarası. I, O, Q hariç, büyük harf + rakam"
            maxLength={17}
          />
        </div>
      </Modal>

      {/* Vehicle Info Modal */}
      <Modal
        isOpen={!!showInfoModal}
        onClose={() => setShowInfoModal(null)}
        title={`Araç Detayları - ${showInfoModal?.plate || ''}`}
        size="lg"
      >
        {showInfoModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: theme.spacing.md }}>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>DURUM</p>
                <div style={{ marginTop: theme.spacing.xs }}>
                  <StatusBadge
                    status={showInfoModal.status === 'MÜSAİT' ? 'success' : showInfoModal.status === 'KİRALI' ? 'danger' : showInfoModal.status === 'BAKIMDA' ? 'warning' : 'default'}
                    text={showInfoModal.status}
                  />
                </div>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>MARKA</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, fontWeight: 600 }}>
                  {showInfoModal.brand}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>MODEL</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, fontWeight: 600 }}>
                  {showInfoModal.model}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>YIL</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.year}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>SEGMENT</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.segment}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>YAKIT</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.fuelType}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>KM</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {formatKm(showInfoModal.km?.toString() || '0')} km
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>ŞASİ NO (VIN)</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamilyMono }}>
                  {showInfoModal.vin || '—'}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>ÖZMAL</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.isOzmal === 'yes' ? 'Evet' : 'Hayır'}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>SAHİP</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.ownerName || '—'}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>ŞOFÖR</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.driverName || '—'}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500 }}>SİGORTA BAŞLANGIÇ</p>
                <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body }}>
                  {showInfoModal.insuranceStartDate || '—'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirm.show}
        onClose={() => setDeleteConfirm({ show: false, id: null })}
        title="Araç Sil"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteConfirm({ show: false, id: null })}>İptal</Button>
            <Button variant="danger" onClick={confirmDelete}>Sil</Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textSecondary }}>
          Bu aracı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
        </p>
      </Modal>

      {/* Toast Notification */}
      <AlertModal
        isOpen={alert.show}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, show: false }))}
      />
      {toast.show && (
        <div style={{
          position: 'fixed',
          bottom: theme.spacing.lg,
          right: theme.spacing.lg,
          padding: `${theme.spacing.md} ${theme.spacing.lg}`,
          backgroundColor: toast.message.includes('Hata') || toast.message.includes('güncellenemedi') ? theme.colors.danger : theme.colors.success,
          color: theme.colors.white,
          borderRadius: theme.borderRadius.md,
          boxShadow: theme.shadows.lg,
          zIndex: theme.zIndex.tooltip,
          animation: 'fadeIn 0.3s ease',
          fontSize: theme.typography.body,
          fontWeight: 500,
        }}>
          {toast.message.includes('Hata') || toast.message.includes('güncellenemedi') ? '❌' : '✅'} {toast.message}
        </div>
      )}
    </div>
  );
}

export default VehiclesPage;

