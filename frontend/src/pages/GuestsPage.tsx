import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import { ConfirmModal, AlertModal } from '../components/ui/ConfirmModal';
import { MasterGuest, Companion } from '../types';

function formatDateTR(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

function GuestsPage() {
  const [guests, setGuests] = useState<MasterGuest[]>([]);
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState<MasterGuest | null>(null);
  const [selectedGuest, setSelectedGuest] = useState<MasterGuest | null>(null);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', passportNo: '', notes: ''
  });
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number | null }>({ show: false, id: null });
  const [alert, setAlert] = useState<{ show: boolean; title: string; message: string }>({ show: false, title: '', message: '' });
  const [companionForm, setCompanionForm] = useState({
    name: '', birthDate: '', relationship: '', notes: ''
  });
  const [showCompanionForm, setShowCompanionForm] = useState(false);
  const [editingCompanion, setEditingCompanion] = useState<Companion | null>(null);

  const resetForm = () => setForm({ name: '', phone: '', email: '', passportNo: '', notes: '' });
  const resetCompanionForm = () => setCompanionForm({ name: '', birthDate: '', relationship: '', notes: '' });

  const loadGuests = () => {
    api.get('/guests')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setGuests(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const loadCompanions = (guestId: number) => {
    api.get(`/guests/${guestId}/companions`)
      .then(res => {
        setCompanions(Array.isArray(res.data) ? res.data : res.data?.data || []);
      });
  };

  useEffect(() => { loadGuests(); }, []);

  const handleSubmit = () => {
    if (!form.name) {
      setAlert({ show: true, title: 'Uyarı', message: 'Müşteri adı zorunludur!' });
      return;
    }
    const payload = { name: form.name, phone: form.phone, email: form.email, passportNo: form.passportNo, notes: form.notes };
    const apiCall = editingGuest
      ? api.put(`/guests/${editingGuest.id}`, payload)
      : api.post('/guests', payload);
    apiCall.then(() => {
      setShowForm(false);
      setEditingGuest(null);
      resetForm();
      loadGuests();
      setToast({ show: true, message: editingGuest ? 'Müşteri güncellendi' : 'Müşteri eklendi' });
      setTimeout(() => setToast({ show: false, message: '' }), 3000);
    }).catch(err => setAlert({ show: true, title: 'Hata', message: 'Hata: ' + (err.response?.data?.message || err.message) }));
  };

  const handleSubmitCompanion = () => {
    if (!companionForm.name || !selectedGuest) return;
    const payload = companionForm;
    const apiCall = editingCompanion
      ? api.put(`/companions/${editingCompanion.id}`, payload)
      : api.post(`/guests/${selectedGuest.id}/companions`, payload);
    apiCall.then(() => {
      setShowCompanionForm(false);
      setEditingCompanion(null);
      resetCompanionForm();
      loadCompanions(selectedGuest.id);
      setToast({ show: true, message: editingCompanion ? 'Refakatçi güncellendi' : 'Refakatçi eklendi' });
      setTimeout(() => setToast({ show: false, message: '' }), 3000);
    }).catch(err => setAlert({ show: true, title: 'Hata', message: 'Hata: ' + (err.response?.data?.message || err.message) }));
  };

  const handleDelete = (id: number) => setDeleteConfirm({ show: true, id });
  const confirmDelete = () => {
    if (!deleteConfirm.id) return;
    api.delete(`/guests/${deleteConfirm.id}`)
      .then(() => {
        if (selectedGuest?.id === deleteConfirm.id) { setSelectedGuest(null); setCompanions([]); }
        loadGuests();
        setToast({ show: true, message: 'Müşteri silindi' });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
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
          onClick={() => { setSelectedGuest(g); loadCompanions(g.id); }}
          style={{ fontWeight: 600, cursor: 'pointer', color: theme.colors.primary, textDecoration: 'underline', textDecorationColor: `${theme.colors.primary}40` }}
        >
          {g.name}
        </span>
      )
    },
    { key: 'phone', title: 'Telefon', render: (g: any) => <span style={{ fontFamily: theme.typography.fontFamilyMono }}>{g.phone || '—'}</span> },
    { key: 'email', title: 'E-posta', render: (g: any) => <span>{g.email || '—'}</span> },
    { key: 'passportNo', title: 'TC/Passaport', render: (g: any) => <span style={{ fontFamily: theme.typography.fontFamilyMono }}>{g.passportNo || '—'}</span> },
    {
      key: 'createdAt', title: 'Kayıt',
      render: (g: any) => <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>{formatDateTR(g.createdAt)}</span>
    },
    {
      key: 'actions', title: 'İşlemler', width: '100px',
      render: (g: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="ghost" size="sm" onClick={() => {
            setEditingGuest(g);
            setForm({ name: g.name, phone: g.phone || '', email: g.email || '', passportNo: g.passportNo || '', notes: g.notes || '' });
            setShowForm(true);
          }}>✏️</Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(g.id)}>🗑️</Button>
        </div>
      )
    }
  ];

  const companionCols: Column<any>[] = [
    { key: 'idx', title: '#', width: '40px', render: (_, idx: number) => <span style={{ color: theme.colors.textLight }}>{idx + 1}</span> },
    { key: 'name', title: 'Ad Soyad', render: (c: any) => <span style={{ fontWeight: 500 }}>{c.name}</span> },
    { key: 'birthDate', title: 'Doğum', render: (c: any) => <span>{c.birthDate ? formatDateTR(c.birthDate) : '—'}</span> },
    { key: 'relationship', title: 'Yakınlık', render: (c: any) => <span>{c.relationship || '—'}</span> },
    {
      key: 'notes', title: 'Notlar',
      render: (c: any) => (
        <span style={{ fontSize: theme.typography.small, color: c.notes ? theme.colors.warning : theme.colors.textLight, fontStyle: c.notes ? 'normal' : 'italic' }}>
          {c.notes || '—'}
        </span>
      )
    },
    {
      key: 'actions', title: '', width: '80px',
      render: (c: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.xs }}>
          <Button variant="ghost" size="sm" onClick={() => {
            setEditingCompanion(c);
            setCompanionForm({ name: c.name, birthDate: c.birthDate || '', relationship: c.relationship || '', notes: c.notes || '' });
            setShowCompanionForm(true);
          }}>✏️</Button>
          <Button variant="ghost" size="sm" onClick={() => {
            api.delete(`/companions/${c.id}`).then(() => { loadCompanions(selectedGuest!.id); setToast({ show: true, message: 'Refakatçi silindi' }); setTimeout(() => setToast({ show: false, message: '' }), 3000); });
          }}>🗑️</Button>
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
            Ana müşterileri ve beraberindekileri yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => { setEditingGuest(null); resetForm(); setShowForm(true); }}>
          ➕ Yeni Müşteri
        </Button>
      </div>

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
            <div style={{ display: 'flex', gap: theme.spacing.sm, alignItems: 'center' }}>
              <Button variant="outline" size="sm" onClick={() => { resetCompanionForm(); setEditingCompanion(null); setShowCompanionForm(true); }}>
                ➕ Refakatçi Ekle
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelectedGuest(null)}>✕ Kapat</Button>
            </div>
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

          <h4 style={{ margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.body, color: theme.colors.textSecondary }}>
            Refakatçiler ({companions.length})
          </h4>
          <Table columns={companionCols} data={companions} loading={false} emptyText="Henüz refakatçi eklenmemiş" />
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
          <Input label="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="05XX XXX XX XX" />
          <Input label="E-posta" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ornek@email.com" />
          <Input label="TC / Pasaport No" value={form.passportNo} onChange={(e) => setForm({ ...form, passportNo: e.target.value })} placeholder="TCKN veya pasaport no" />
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

      {/* Add/Edit Companion Modal */}
      <Modal
        isOpen={showCompanionForm}
        onClose={() => { setShowCompanionForm(false); setEditingCompanion(null); resetCompanionForm(); }}
        title={editingCompanion ? 'Refakatçi Düzenle' : 'Refakatçi Ekle'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowCompanionForm(false); setEditingCompanion(null); resetCompanionForm(); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmitCompanion}>{editingCompanion ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Ad Soyad *" value={companionForm.name} onChange={(e) => setCompanionForm({ ...companionForm, name: e.target.value })} placeholder="Ad soyad" />
          <Input label="Doğum Tarihi" type="date" value={companionForm.birthDate} onChange={(e) => setCompanionForm({ ...companionForm, birthDate: e.target.value })} />
          <Input label="Yakınlık Derecesi" value={companionForm.relationship} onChange={(e) => setCompanionForm({ ...companionForm, relationship: e.target.value })} placeholder="Eşi, Oğlu, Kızı, Arkadaşı..." />
        </div>
        <div style={{ marginTop: theme.spacing.md }}>
          <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
            Özel Notlar / Hassasiyetler
          </label>
          <textarea
            value={companionForm.notes}
            onChange={(e) => setCompanionForm({ ...companionForm, notes: e.target.value })}
            placeholder="Alerji, sağlık durumu, özel istekler..."
            rows={3}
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
          Bu müşteriyi ve tüm refakatçilerini silmek istediğinizden emin misiniz?
        </p>
      </Modal>

      <AlertModal isOpen={alert.show} title={alert.title} message={alert.message} onClose={() => setAlert(a => ({ ...a, show: false }))} />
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
    </div>
  );
}

export default GuestsPage;
