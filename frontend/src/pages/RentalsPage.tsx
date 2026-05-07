import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { ConfirmModal, AlertModal } from '../components/ui/ConfirmModal';

function sanitizeEmail(value: string): string {
  const trChars: Record<string, string> = {
    'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ı': 'i', 'İ': 'i',
    'ö': 'o', 'Ö': 'o', 'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u'
  };
  return value.replace(/[çÇğĞıİöÖşŞüÜ]/g, ch => trChars[ch] || ch);
}

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

function formatEmail(value: string): string {
  const sanitized = sanitizeEmail(value);
  return sanitized.replace(/[^a-zA-Z0-9@._\-]/g, '').toLowerCase();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && /^[a-zA-Z0-9@._\-]+$/.test(value);
}

function RentalsPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'vehicles' | 'rentals' | 'all'>(
    location.pathname === '/rentals/active' ? 'rentals' : 'vehicles'
  );
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingRental, setEditingRental] = useState<any>(null);
  const [expandedCustomer, setExpandedCustomer] = useState<number | null>(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [confirm, setConfirm] = useState<{ show: boolean; title: string; message: string; variant?: 'primary' | 'danger' | 'outline'; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });
  const [alert, setAlert] = useState<{ show: boolean; title: string; message: string }>({ show: false, title: '', message: '' });
  const [emailWarning, setEmailWarning] = useState('');
  const [reservationConfirm, setReservationConfirm] = useState(false);
  const [form, setForm] = useState({
    customerName: '', idNumber: '', phone: '', email: '',
    vehicleId: '', startDate: '', endDate: '', dailyPrice: '', totalPrice: '',
    status: 'AKTİF', notes: ''
  });
  const [vehicleForm, setVehicleForm] = useState({
    plate: '', brand: '', model: '', year: '', fuelType: 'BENZİN',
    segment: 'EKONOMİ', isOzmal: 'no', status: 'MÜSAİT'
  });

  const loadData = () => {
    Promise.all([api.get('/vehicles'), api.get('/rentals')])
      .then(([vRes, rRes]) => {
        setVehicles(Array.isArray(vRes.data) ? vRes.data : vRes.data?.data || []);
        setRentals(Array.isArray(rRes.data) ? rRes.data : rRes.data?.data || []);
        setLoading(false);
      }).catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    setActiveTab(location.pathname === '/rentals/active' ? 'rentals' : 'vehicles');
  }, [location.pathname]);

  const handleAddVehicle = () => {
    if (!vehicleForm.plate || !vehicleForm.brand || !vehicleForm.model || !vehicleForm.year) {
      setAlert({ show: true, title: 'Uyarı', message: 'Lütfen tüm zorunlu araç alanlarını doldurun!' });
      return;
    }
    api.post('/vehicles', {
      ...vehicleForm,
      year: Number(vehicleForm.year),
      isOzmal: vehicleForm.isOzmal === 'yes'
    }).then(() => {
      setShowVehicleForm(false);
      setVehicleForm({ plate: '', brand: '', model: '', year: '', fuelType: 'BENZİN', segment: 'EKONOMİ', isOzmal: 'no', status: 'MÜSAİT' });
      loadData();
    });
  };

  const handleSubmit = () => {
    if (!form.customerName || !form.vehicleId || !form.startDate || !form.endDate) {
      setAlert({ show: true, title: 'Uyarı', message: 'Lütfen tüm zorunlu alanları doldurun!' });
      return;
    }
    if (form.idNumber && !/^\d{11}$/.test(form.idNumber)) {
      setAlert({ show: true, title: 'Uyarı', message: 'TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!' });
      return;
    }
    if (form.email && !isValidEmail(form.email)) {
      setAlert({ show: true, title: 'Uyarı', message: 'Geçerli bir e-posta adresi giriniz! (Örn: ornek@mail.com)' });
      return;
    }
    const vehicle = vehicles.find((v: any) => v.id === parseInt(form.vehicleId));
    api.post('/rentals', {
      customerName: form.customerName.toUpperCase(),
      idNumber: form.idNumber.toUpperCase(),
      phone: form.phone,
      email: form.email.toLowerCase(),
      vehicleId: parseInt(form.vehicleId),
      vehiclePlate: vehicle?.plate || '',
      vehicleInfo: `${vehicle?.brand || ''} ${vehicle?.model || ''}`.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      dailyPrice: Number(form.dailyPrice.replace(/\D/g, '')) || 0,
      totalPrice: Number(form.totalPrice.replace(/\D/g, '')) || 0,
      status: form.status,
      notes: form.notes.toUpperCase()
    }).then(() => {
      setShowForm(false);
      setForm({ customerName: '', idNumber: '', phone: '', email: '', vehicleId: '', startDate: '', endDate: '', dailyPrice: '', totalPrice: '', status: 'AKTİF', notes: '' });
      loadData();
    });
  };

  const handleEdit = (r: any) => {
    setEditingRental(r);
    setShowEditForm(true);
  };

  const handleUpdate = () => {
    if (!editingRental) return;
    if (editingRental.idNumber && !/^\d{11}$/.test(editingRental.idNumber)) {
      setAlert({ show: true, title: 'Uyarı', message: 'TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!' });
      return;
    }
    if (editingRental.email && !isValidEmail(editingRental.email)) {
      setAlert({ show: true, title: 'Uyarı', message: 'Geçerli bir e-posta adresi giriniz! (Örn: ornek@mail.com)' });
      return;
    }
    api.put(`/rentals/${editingRental.id}`, {
      endDate: editingRental.endDate,
      totalPrice: editingRental.totalPrice,
      phone: editingRental.phone,
      email: editingRental.email,
      idNumber: editingRental.idNumber,
      notes: editingRental.notes
    })
      .then(() => {
        setShowEditForm(false);
        setEditingRental(null);
        loadData();
      })
      .catch(err => console.error('Güncellenemedi:', err));
  };

  const handleDelete = (id: number) => {
    setConfirm({
      show: true, title: 'Kiralamayı Sil', message: 'Bu kiralamayı silmek istediğinize emin misiniz?',
      variant: 'danger', onConfirm: () => {
        setConfirm(c => ({ ...c, show: false }));
        api.delete(`/rentals/${id}`).then(() => loadData());
      }
    });
  };

  const handleComplete = (id: number) => {
    setConfirm({
      show: true, title: 'Kiralamayı Tamamla', message: 'Bu kiralamayı tamamlamak istediğinize emin misiniz?',
      onConfirm: () => {
        setConfirm(c => ({ ...c, show: false }));
        api.put(`/rentals/${id}`, { status: 'TAMAMLANAN' }).then(() => loadData());
      }
    });
  };

  const vehicleColumns: Column<any>[] = [
    { key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
    { key: 'plate', title: 'Plaka',
      render: (v: any) => (
        <span style={{
          fontFamily: theme.typography.fontFamilyMono, fontWeight: 700,
          background: theme.colors.primary, color: theme.colors.white,
          padding: `${theme.spacing.xs} ${theme.spacing.sm}`, borderRadius: theme.borderRadius.sm
        }}>{v.plate}</span>
      )
    },
    { key: 'info', title: 'Araç Bilgileri',
      render: (v: any) => (
        <div>
          <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{v.brand} {v.model}</div>
          <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight }}>{v.segment} • {v.fuelType}</div>
        </div>
      )
    },
    { key: 'status', title: 'Durum',
      render: (v: any) => (
        <StatusBadge status={v.status === 'MÜSAİT' ? 'success' : v.status === 'KİRALI' ? 'danger' : 'warning'} text={v.status} size="sm" />
      )
    },
    { key: 'actions', title: 'İşlemler', width: '120px',
      render: (v: any) =>
        v.status === 'KİRALI' ? (
          <span style={{ fontSize: theme.typography.xs, color: theme.colors.warning, fontWeight: 500 }}>
            KİRALI
          </span>
        ) : v.status === 'BAKIMDA' ? (
          <span style={{ fontSize: theme.typography.xs, color: theme.colors.danger, fontWeight: 500 }}>
            BAKIMDA
          </span>
        ) : (
          <Button variant="outline" size="sm" onClick={() => {
            setForm({ ...form, vehicleId: v.id.toString(), status: 'AKTİF' });
            setShowForm(true);
          }}>Kirala</Button>
        )
    },
  ];

  const rentalColumns: Column<any>[] = [
    { key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
    { key: 'customer', title: 'Müşteri',
      render: (r: any) => (
        <div>
          <div
            onClick={() => setExpandedCustomer(expandedCustomer === r.id ? null : r.id)}
            style={{ fontWeight: 600, color: theme.colors.primary, cursor: 'pointer', userSelect: 'none' }}
          >
            {r.customerName} {expandedCustomer === r.id ? '▲' : '▼'}
          </div>
          {expandedCustomer === r.id && (
            <div style={{
              marginTop: theme.spacing.xs, padding: theme.spacing.sm,
              background: theme.colors.surface, borderRadius: theme.borderRadius.sm,
              fontSize: theme.typography.xs, lineHeight: 1.6
            }}>
              {r.phone && <div>📞 {r.phone}</div>}
              {r.email && <div>✉️ {r.email}</div>}
              {r.idNumber && <div>🪪 {r.idNumber}</div>}
              {r.notes && <div>📝 {r.notes}</div>}
            </div>
          )}
        </div>
      )
    },
    { key: 'vehicle', title: 'Araç', render: (r: any) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
        <span style={{
          fontFamily: theme.typography.fontFamilyMono, fontWeight: 700,
          background: theme.colors.primary, color: theme.colors.white,
          padding: '2px 8px', borderRadius: theme.borderRadius.sm, fontSize: theme.typography.xs
        }}>{r.vehiclePlate}</span>
        <span style={{ fontSize: theme.typography.small }}>{r.vehicleInfo}</span>
      </div>
    )},
    { key: 'dates', title: 'Tarihler',
      render: (r: any) => (
        <div style={{ fontSize: theme.typography.small }}>
          <div>{r.startDate} → {r.endDate}</div>
        </div>
      )
    },
    { key: 'price', title: 'Ücret',
      render: (r: any) => <span style={{ fontWeight: 600, color: theme.colors.success }}>{formatTRY(r.totalPrice)} ₺</span>
    },
    { key: 'status', title: 'Durum',
      render: (r: any) => (
        <StatusBadge status={r.status === 'AKTİF' ? 'success' : r.status === 'BEKLEMEDE' ? 'warning' : 'danger'} text={r.status} size="sm" />
      )
    },
    { key: 'actions', title: 'İşlemler', width: '140px',
      render: (r: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.xs }}>
          {r.status === 'AKTİF' ? (
            <Button variant="outline" size="sm" onClick={() => handleComplete(r.id)}>Kapat</Button>
          ) : r.status === 'BEKLEMEDE' ? (
            <Button variant="ghost" size="sm" onClick={() => handleDelete(r.id)}>🗑️</Button>
          ) : null}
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
            🔑 Rent A Car
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Araç kiralama işlemlerini yönetin
          </p>
        </div>
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="outline" onClick={() => setShowVehicleForm(true)}>➕ Araç Ekle</Button>
          <Button variant="primary" onClick={() => {
            const available = vehicles.filter(v => v.status === 'MÜSAİT');
            if (available.length === 0) {
              setReservationConfirm(true);
            } else {
              setForm({ ...form, status: 'AKTİF' });
              setShowForm(true);
            }
          }}>➕ Yeni Kiralama</Button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: theme.spacing.sm, borderBottom: `2px solid ${theme.colors.border}` }}>
        {(['vehicles', 'rentals', 'all'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${activeTab === tab ? theme.colors.primary : 'transparent'}`,
              color: activeTab === tab ? theme.colors.primary : theme.colors.textLight,
              fontWeight: activeTab === tab ? 600 : 400,
              cursor: 'pointer',
              fontSize: theme.typography.body,
              fontFamily: theme.typography.fontFamily,
              transition: `all ${theme.transitions.fast}`,
            }}
          >
            {tab === 'vehicles' ? 'Araç Listesi' : tab === 'rentals' ? 'Aktif Kiralamalar' : 'Tüm Kiralamalar'}
          </button>
        ))}
      </div>

      {/* Content */}
      <Card padding="sm" noPadding>
        <Table
          columns={activeTab === 'vehicles' ? vehicleColumns : rentalColumns}
          data={activeTab === 'vehicles' ? vehicles : activeTab === 'rentals' ? rentals.filter(r => r.status === 'AKTİF') : rentals}
          loading={loading}
          emptyText={activeTab === 'vehicles' ? 'Araç bulunmuyor' : activeTab === 'rentals' ? 'Aktif kiralama bulunmuyor' : 'Kiralama kaydı bulunmuyor'}
        />
      </Card>

      {/* Add Rental Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Yeni Kiralama" size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>Kaydet</Button>
          </>
        }>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Müşteri Adı *" value={form.customerName} onChange={(e) => setForm({...form, customerName: e.target.value})} />
          <Input label="TC No" value={form.idNumber} onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
            setForm({...form, idNumber: digits});
          }} placeholder="11 haneli TC Kimlik No" maxLength={11} />
          <Input label="Telefon" value={form.phone} onChange={(e) => setForm({...form, phone: formatPhone(e.target.value)})} placeholder="555 123 4567" maxLength={12} />
          <div>
            <Input label="E-posta" type="email" value={form.email} onChange={(e) => {
              const raw = e.target.value;
              if (/[çÇğĞıİöÖşŞüÜ]/.test(raw)) {
                setEmailWarning('Türkçe karakter kullanmayınız!');
              } else {
                setEmailWarning('');
              }
              setForm({...form, email: formatEmail(raw)});
            }} placeholder="ornek@mail.com" />
            {emailWarning && <div style={{ marginTop: '4px', fontSize: theme.typography.xs, color: theme.colors.danger }}>⚠️ {emailWarning}</div>}
          </div>
          <Input label="Başlangıç *" type="date" value={form.startDate} onChange={(e) => setForm({...form, startDate: e.target.value})} />
          <Input label="Bitiş *" type="date" value={form.endDate} onChange={(e) => setForm({...form, endDate: e.target.value})} />
          <Input label="Günlük Ücret" value={form.dailyPrice} onChange={(e) => setForm({...form, dailyPrice: e.target.value})} />
          <Input label="Toplam Ücret" value={form.totalPrice} onChange={(e) => setForm({...form, totalPrice: e.target.value})} />
        </div>
      </Modal>

      {/* Edit Rental Modal */}
      <Modal isOpen={showEditForm} onClose={() => { setShowEditForm(false); setEditingRental(null); }} title="Kiralamayı Güncelle" size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowEditForm(false); setEditingRental(null); }}>İptal</Button>
            <Button variant="primary" onClick={handleUpdate}>Güncelle</Button>
          </>
        }>
        {editingRental && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <div style={{
              padding: theme.spacing.md, background: theme.colors.surface,
              borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}`
            }}>
              <div style={{ fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary, marginBottom: theme.spacing.sm }}>
                📋 Mevcut Kiralama Bilgileri
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
                <div><strong>Müşteri:</strong> {editingRental.customerName}</div>
                <div><strong>Araç:</strong> {editingRental.vehicleInfo || editingRental.vehiclePlate}</div>
                <div><strong>Başlangıç:</strong> {editingRental.startDate}</div>
                <div><strong>Günlük Ücret:</strong> {formatTRY(editingRental.dailyPrice)} ₺</div>
                <div><strong>Bitiş:</strong> {editingRental.endDate}</div>
                <div><strong>Toplam Ücret:</strong> {formatTRY(editingRental.totalPrice)} ₺</div>
              </div>
            </div>

            <div style={{
              padding: theme.spacing.md, background: theme.colors.surface,
              borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}`
            }}>
              <div style={{ fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary, marginBottom: theme.spacing.sm }}>
                ✏️ Güncelleme Yap
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
                <Input label="Yeni Bitiş Tarihi" type="date" value={editingRental.endDate} onChange={(e) => setEditingRental({...editingRental, endDate: e.target.value})} />
                <Input label="Yeni Toplam Ücret" value={editingRental.totalPrice?.toString() || ''} onChange={(e) => setEditingRental({...editingRental, totalPrice: Number(e.target.value.replace(/\D/g, '')) || 0})} />
                <Input label="Telefon" value={editingRental.phone || ''} onChange={(e) => setEditingRental({...editingRental, phone: formatPhone(e.target.value)})} placeholder="555 123 4567" maxLength={12} />
                <div>
                  <Input label="E-posta" type="email" value={editingRental.email || ''} onChange={(e) => {
                    const raw = e.target.value;
                    if (/[çÇğĞıİöÖşŞüÜ]/.test(raw)) {
                      setEmailWarning('Türkçe karakter kullanmayınız!');
                    } else {
                      setEmailWarning('');
                    }
                    setEditingRental({...editingRental, email: formatEmail(raw)});
                  }} placeholder="ornek@mail.com" />
                  {emailWarning && <div style={{ marginTop: '4px', fontSize: theme.typography.xs, color: theme.colors.danger }}>⚠️ {emailWarning}</div>}
                </div>
                <Input label="TC No" value={editingRental.idNumber || ''} onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
                  setEditingRental({...editingRental, idNumber: digits});
                }} placeholder="11 haneli TC Kimlik No" maxLength={11} />
                <Input label="Notlar" value={editingRental.notes || ''} onChange={(e) => setEditingRental({...editingRental, notes: e.target.value})} />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Vehicle Modal */}
      <Modal isOpen={showVehicleForm} onClose={() => setShowVehicleForm(false)} title="Yeni Araç Ekle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowVehicleForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleAddVehicle}>Kaydet</Button>
          </>
        }>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Plaka *" value={vehicleForm.plate} onChange={(e) => setVehicleForm({...vehicleForm, plate: e.target.value})} />
          <Input label="Marka *" value={vehicleForm.brand} onChange={(e) => setVehicleForm({...vehicleForm, brand: e.target.value})} />
          <Input label="Model *" value={vehicleForm.model} onChange={(e) => setVehicleForm({...vehicleForm, model: e.target.value})} />
          <Input label="Yıl *" type="number" value={vehicleForm.year} onChange={(e) => setVehicleForm({...vehicleForm, year: e.target.value})} />
        </div>
      </Modal>

      {/* Confirm & Alert Modals */}
      <ConfirmModal
        isOpen={confirm.show}
        title={confirm.title}
        message={confirm.message}
        variant={confirm.variant || 'primary'}
        confirmText="Evet"
        cancelText="İptal"
        onConfirm={confirm.onConfirm}
        onCancel={() => setConfirm(c => ({ ...c, show: false }))}
      />
      <AlertModal
        isOpen={alert.show}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, show: false }))}
      />
      <ConfirmModal
        isOpen={reservationConfirm}
        title="Rezervasyon"
        message="⚠️ Kiralanabilir araç bulunmuyor. Rezervasyon (BEKLEMEDE) olarak kaydetmek ister misiniz?"
        variant="outline"
        confirmText="Evet, rezervasyon yap"
        cancelText="İptal"
        onConfirm={() => {
          setReservationConfirm(false);
          setForm({ ...form, status: 'BEKLEMEDE' });
          setShowForm(true);
        }}
        onCancel={() => setReservationConfirm(false)}
      />
    </div>
  );
}

export default RentalsPage;

