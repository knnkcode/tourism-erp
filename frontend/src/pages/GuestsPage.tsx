import React, { useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import PhoneInput from '../components/ui/PhoneInput';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { MasterGuest } from '../types';
import { countries } from '../constants/countries';

function validateTCKN(tc: string): string | null {
  if (!/^\d{11}$/.test(tc)) return 'TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!';
  if (tc[0] === '0') return 'TC Kimlik numarasının ilk hanesi 0 olamaz!';
  const d = tc.split('').map(Number);
  const oddSum = d[0] + d[2] + d[4] + d[6] + d[8];
  const evenSum = d[1] + d[3] + d[5] + d[7];
  const d10 = ((oddSum * 7 - evenSum) % 10 + 10) % 10;
  if (d10 !== d[9]) return 'TC Kimlik numarası geçersiz!';
  const sumFirst10 = d.slice(0, 10).reduce((a, b) => a + b, 0);
  if (sumFirst10 % 10 !== d[10]) return 'TC Kimlik numarası geçersiz!';
  return null;
}

function formatDateTR(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

const sourceLabels: Record<string, string> = {
  vip_tur: 'VIP Tur',
  rent_a_car: 'Rent a Car',
  potansiyel: 'Potansiyel',
  konaklama: 'Konaklama',
};

const sourceColors: Record<string, string> = {
  vip_tur: '#8b5cf6',
  rent_a_car: '#f59e0b',
  potansiyel: '#64748b',
  konaklama: '#06b6d4',
};

function GuestsPage() {
  const { hasRole } = useAuth();
  const [guests, setGuests] = useState<MasterGuest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState<MasterGuest | null>(null);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: '', source: 'potansiyel'
  });
  const [sourceFilter, setSourceFilter] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<MasterGuest | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number | null }>({ show: false, id: null });
  const [phoneDuplicateConfirm, setPhoneDuplicateConfirm] = useState<{
    show: boolean; guestName: string; guestPhone: string; onConfirm: () => void;
  }>({ show: false, guestName: '', guestPhone: '', onConfirm: () => {} });

  const resetForm = () => setForm({ name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: '', source: 'potansiyel' });

  const loadGuests = () => {
    api.get('/guests')
      .then(res => {
        let data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        if (sourceFilter) {
          data = data.filter((g: any) => g.source === sourceFilter);
        }
        setGuests(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadGuests(); }, [sourceFilter]);

  const hasTurkishChars = (v: string) => /[çÇğĞıİöÖşŞüÜ]/.test(v);

  const submitGuest = (forcePhoneDuplicate = false) => {
    const payload: any = { name: form.name, phone: form.phone, email: form.email, idType: form.idType, passportNo: form.passportNo, country: form.country, notes: form.notes, source: form.source };
    if (forcePhoneDuplicate) payload.forcePhoneDuplicate = true;
    const apiCall = editingGuest
      ? api.put(`/guests/${editingGuest.id}`, payload)
      : api.post('/guests', payload);
    apiCall.then(() => {
      setShowForm(false);
      setEditingGuest(null);
      resetForm();
      loadGuests();
      toast.success(editingGuest ? 'Müşteri güncellendi' : 'Müşteri eklendi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const handleSubmit = () => {
    const nameTrimmed = form.name.trim();
    if (!nameTrimmed || nameTrimmed.length < 3) {
      toast.warning('Müşteri adı en az 3 karakter olmalıdır!');
      return;
    }
    if (/^(.)\1+$/.test(nameTrimmed)) {
      toast.warning('Müşteri adı aynı karakterden oluşamaz!');
      return;
    }
    if (!/[aeiouAEIOUöÖüÜıİ]/.test(nameTrimmed)) {
      toast.warning('Müşteri adı en az bir sesli harf içermelidir!');
      return;
    }
    if (!form.country) {
      toast.warning('Ülke seçimi zorunludur!');
      return;
    }
    if (hasTurkishChars(form.email)) {
      toast.warning('E-posta adresinde Türkçe karakter kullanmayınız! (ç,ğ,ı,İ,ö,ş,ü)');
      return;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.warning('Geçerli bir e-posta adresi giriniz!');
      return;
    }
    if (form.phone) {
      const cleanPhone = form.phone.replace(/\D/g, '');
      if (!cleanPhone.startsWith('90') || cleanPhone.length !== 12 || !/^905\d{9}$/.test(cleanPhone)) {
        toast.warning('Geçerli bir telefon numarası giriniz!');
        return;
      }
    }
    if (form.idType === 'tc' && form.passportNo) {
      const tcError = validateTCKN(form.passportNo);
      if (tcError) {
        toast.warning(tcError);
        return;
      }
    }
    if (form.phone) {
      const cleanPhone = form.phone.replace(/\D/g, '').replace(/^0/, '90');
      const duplicatePhone = guests.find(g => g.phone.replace(/\D/g, '').replace(/^0/, '90') === cleanPhone && (!editingGuest || g.id !== editingGuest.id));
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
    if (form.passportNo) {
      const duplicatePassport = guests.find(g => g.passportNo === form.passportNo && (!editingGuest || g.id !== editingGuest.id));
      if (duplicatePassport) {
        toast.warning(form.idType === 'tc' ? 'Bu TC Kimlik numarası başka bir müşteriye kayıtlı!' : 'Bu pasaport numarası başka bir müşteriye kayıtlı!');
        return;
      }
    }
    submitGuest();
  };

  const handleDelete = (id: number) => setDeleteConfirm({ show: true, id });
  const confirmDelete = () => {
    if (!deleteConfirm.id) return;
    api.delete(`/guests/${deleteConfirm.id}`)
      .then(() => {
        if (selectedGuest?.id === deleteConfirm.id) { setSelectedGuest(null); }
        loadGuests();
        toast.success('Müşteri silindi');
      });
    setDeleteConfirm({ show: false, id: null });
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
      key: 'name', title: 'Ad Soyad',
      render: (g: any) => (
        <span
          onClick={() => { setSelectedGuest(g); }}
          style={{ fontWeight: 600, cursor: 'pointer', color: theme.colors.primary, textDecoration: 'underline', textDecorationColor: `${theme.colors.primary}40` }}
        >
          {g.name}
        </span>
      )
    },
    {
      key: 'phone', title: 'Telefon',
      render: (g: any) => {
        const p = g.phone || '';
        const digits = p.replace(/\D/g, '');
        let display = p;
        if (digits.startsWith('05')) {
          display = `+90 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
        } else if (digits.startsWith('90')) {
          display = `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;
        }
        return <span style={{ fontFamily: theme.typography.fontFamilyMono }}>{display || '—'}</span>;
      }
    },
    { key: 'email', title: 'E-posta', render: (g: any) => <span>{g.email || '—'}</span> },
    {
      key: 'idType', title: 'Tür', width: '100px',
      render: (g: any) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: '3px 10px', borderRadius: theme.borderRadius.full,
          fontSize: theme.typography.xs, fontWeight: 600,
          color: g.idType === 'tc' ? '#6366f1' : '#059669',
          backgroundColor: g.idType === 'tc' ? '#6366f115' : '#05966915',
        }}>
          {g.idType === 'tc' ? 'TCKN' : 'Pasaport'}
        </span>
      )
    },
    { key: 'passportNo', title: 'No', render: (g: any) => <span style={{ fontFamily: theme.typography.fontFamilyMono }}>{g.passportNo || '—'}</span> },
    { key: 'country', title: 'Ülke', render: (g: any) => <span>{g.country || '—'}</span> },
    {
      key: 'source', title: 'Kaynak', width: '120px',
      render: (g: any) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: '3px 10px', borderRadius: theme.borderRadius.full,
          fontSize: theme.typography.xs, fontWeight: 600,
          color: sourceColors[g.source] || '#64748b',
          backgroundColor: `${sourceColors[g.source] || '#64748b'}15`,
        }}>
          {sourceLabels[g.source] || g.source || '—'}
        </span>
      )
    },
    {
      key: 'createdAt', title: 'Kayıt',
      render: (g: any) => <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>{formatDateTR(g.createdAt)}</span>
    },
    {
      key: 'actions', title: 'İşlemler', width: '100px',
      render: (g: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          {hasRole('SUPER_ADMIN') && (
            <>
          <button
            onClick={() => {
              setEditingGuest(g);
              setForm({ name: g.name, phone: g.phone || '', email: g.email || '', idType: (g as any).idType || 'tc', passportNo: g.passportNo || '', country: g.country || '', notes: g.notes || '', source: g.source || 'manual' });
              setShowForm(true);
            }}
            title="Düzenle"
            style={{
              width: '32px', height: '32px', borderRadius: '6px',
              border: '1px solid #e2e8f0', background: '#ffffff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#64748b', cursor: 'pointer', transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#059669'; e.currentTarget.style.borderColor = '#a7f3d0'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => handleDelete(g.id)}
            title="Sil"
            style={{
              width: '32px', height: '32px', borderRadius: '6px',
              border: '1px solid #e2e8f0', background: '#ffffff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#64748b', cursor: 'pointer', transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = '#fecaca'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
          >
            <Trash2 size={15} />
          </button>
          </>
          )}
        </div>
      )
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            👥 Müşteri Rehberi
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Müşterileri yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => { setEditingGuest(null); resetForm(); setShowForm(true); }}>
          ➕ Yeni Müşteri
        </Button>
      </div>

      <Card padding="md">
        <div style={{ display: 'flex', gap: theme.spacing.md, alignItems: 'flex-end' }}>
          <div style={{ minWidth: '200px' }}>
            <Select
              label="Kaynak Filtrele"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              options={[
                { value: '', label: 'Tümü' },
               { value: 'vip_tur', label: 'VIP Tur' },
               { value: 'rent_a_car', label: 'Rent a Car' },
               { value: 'konaklama', label: 'Konaklama' },
               { value: 'potansiyel', label: 'Potansiyel' },
              ]}
            />
          </div>
        </div>
      </Card>

      <Card padding="sm" noPadding>
        <Table columns={columns} data={guests} loading={loading} emptyText="Henüz müşteri eklenmemiş" />
      </Card>

      {selectedGuest && (
        <Card padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.md }}>
            <div>
              <h3 style={{ margin: 0, fontSize: theme.typography.h3, color: theme.colors.textPrimary }}>
                👤 {selectedGuest.name}
              </h3>
              <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
                {selectedGuest.phone && `${selectedGuest.phone}`}{selectedGuest.phone && selectedGuest.email ? ' • ' : ''}{selectedGuest.email && `${selectedGuest.email}`}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedGuest(null)}>✕ Kapat</Button>
          </div>

          {selectedGuest.notes && (
            <div style={{
              padding: theme.spacing.md, marginBottom: theme.spacing.md,
              background: `${theme.colors.warning}12`, borderRadius: theme.borderRadius.md,
              border: `1px solid ${theme.colors.warning}40`,
            }}>
              <strong style={{ fontSize: theme.typography.small, color: theme.colors.warning }}>⚠ Özel Notlar / Hassasiyetler</strong>
              <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.body, color: theme.colors.textPrimary, whiteSpace: 'pre-wrap' }}>
                {selectedGuest.notes}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Add/Edit Guest Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingGuest(null); resetForm(); }}
        title={editingGuest ? 'Müşteri Düzenle' : 'Yeni Müşteri'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditingGuest(null); resetForm(); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingGuest ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Ad Soyad *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ad soyad girin" />
          <PhoneInput label="Telefon" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="5XX XXX XX XX" />
          <Input label="E-posta" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ornek@email.com" />
          <Select
            label="Kimlik Türü"
            value={form.idType}
            onChange={(e) => setForm({ ...form, idType: e.target.value, passportNo: '' })}
            options={[
              { value: 'tc', label: 'TC Kimlik No' },
              { value: 'pasaport', label: 'Pasaport No' },
            ]}
          />
          <Input
            label={form.idType === 'tc' ? 'TC Kimlik No' : 'Pasaport No'}
            value={form.passportNo}
            onChange={(e) => setForm({ ...form, passportNo: form.idType === 'tc' ? e.target.value.replace(/\D/g, '').slice(0, 11) : e.target.value })}
            placeholder={form.idType === 'tc' ? '11 haneli TCKN' : 'Pasaport numarası'}
          />
          <Select
            label="Kaynak"
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            options={[
              { value: 'potansiyel', label: 'Potansiyel' },
              { value: 'vip_tur', label: 'VIP Tur' },
              { value: 'rent_a_car', label: 'Rent a Car' },
              { value: 'konaklama', label: 'Konaklama' },
            ]}
          />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Ülke
            </label>
            <select
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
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
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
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

      {/* Delete Confirmation */}
      <Modal
        isOpen={deleteConfirm.show}
        onClose={() => setDeleteConfirm({ show: false, id: null })}
        title="Müşteriyi Sil"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteConfirm({ show: false, id: null })}>İptal</Button>
            <Button variant="danger" onClick={confirmDelete}>Sil</Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textSecondary }}>
          Bu müşteriyi silmek istediğinizden emin misiniz?
        </p>
      </Modal>

      {/* Phone Duplicate Confirmation */}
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

export default GuestsPage;
