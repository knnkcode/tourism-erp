import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import { ConfirmModal, AlertModal } from '../components/ui/ConfirmModal';
import { Driver } from '../types';

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

function DriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', photo: '' });
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });
  const [alert, setAlert] = useState<{ show: boolean; title: string; message: string }>({ show: false, title: '', message: '' });

  const loadDrivers = () => {
    api.get('/drivers')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setDrivers(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadDrivers(); }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isEdit && editingDriver) {
          setEditingDriver({ ...editingDriver, photo: reader.result as string });
        } else {
          setForm({ ...form, photo: reader.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!form.name || !form.phone) {
      setAlert({ show: true, title: 'Uyarı', message: 'Lütfen tüm alanları doldurun!' });
      return;
    }
    api.post('/drivers', { ...form, name: form.name.toUpperCase() })
      .then(() => {
        setShowForm(false);
        setForm({ name: '', phone: '', photo: '' });
        loadDrivers();
        setToast({ show: true, message: 'Şoför başarıyla eklendi' });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
      })
      .catch(err => setAlert({ show: true, title: 'Hata', message: 'Hata: ' + err.message }));
  };

  const handleUpdate = () => {
    if (!editingDriver) return;
    api.put(`/drivers/${editingDriver.id}`, {
      ...editingDriver,
      name: editingDriver.name.toUpperCase()
    })
      .then(() => {
        loadDrivers();
        setEditingDriver(null);
        setToast({ show: true, message: 'Şoför başarıyla güncellendi' });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
      })
      .catch(err => console.error('Güncellenemedi:', err));
  };

  const handleDelete = (id: number) => {
    setConfirmAction({
      show: true,
      title: 'Silme Onayı',
      message: 'Bu şoförü silmek istediğinizden emin misiniz?',
      onConfirm: () => {
        api.delete(`/drivers/${id}`)
          .then(() => {
            loadDrivers();
            setToast({ show: true, message: 'Şoför başarıyla silindi' });
            setTimeout(() => setToast({ show: false, message: '' }), 3000);
          })
          .catch(err => console.error('Silinemedi:', err));
      }
    });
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
      key: 'info', title: 'Şoför Bilgileri',
      render: (d: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: theme.borderRadius.md,
            overflow: 'hidden', border: `2px solid ${theme.colors.border}`
          }}>
            {d.photo ? (
              <img src={d.photo} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{
                width: '100%', height: '100%', background: `${theme.colors.primary}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
              }}>
                👨‍✈️
              </div>
            )}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{d.name}</div>
            <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight, marginTop: '2px' }}>
              📞 {d.phone}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'actions', title: 'İşlemler', width: '160px',
      render: (d: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="ghost" size="sm" onClick={() => setEditingDriver(d)}>
            ✏️
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(d.id)}>🗑️</Button>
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
            👨‍✈️ Şoför Yönetimi
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Tüm şoförleri görüntüleyin ve yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowForm(true)}>
          ➕ Yeni Şoför Ekle
        </Button>
      </div>

      {/* Drivers Table */}
      <Card padding="sm" noPadding>
        <Table
          columns={columns}
          data={drivers}
          loading={loading}
          emptyText="Henüz şoför eklenmemiş"
        />
      </Card>

      {/* Add Driver Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Yeni Şoför Ekle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <Input
            label="Ad Soyad *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Şoför adını girin"
          />
          <Input
            label="Telefon *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })}
            placeholder="555 123 4567"
            maxLength={12}
          />
          <div>
            <label style={{
              display: 'block', marginBottom: theme.spacing.sm,
              fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary
            }}>
              Fotoğraf
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handlePhotoUpload(e)}
              style={{
                width: '100%', padding: theme.spacing.sm,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              }}
            />
            {form.photo && (
              <div style={{ marginTop: theme.spacing.md, textAlign: 'center' }}>
                <img src={form.photo} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: theme.borderRadius.md }} />
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Edit Driver Modal */}
      <Modal
        isOpen={!!editingDriver}
        onClose={() => setEditingDriver(null)}
        title="Şoför Düzenle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditingDriver(null)}>İptal</Button>
            <Button variant="primary" onClick={handleUpdate}>Güncelle</Button>
          </>
        }
      >
        {editingDriver && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <Input
              label="Ad Soyad"
              value={editingDriver.name}
              onChange={(e) => setEditingDriver({ ...editingDriver, name: e.target.value })}
            />
            <Input
              label="Telefon"
              value={editingDriver.phone}
              onChange={(e) => setEditingDriver({ ...editingDriver, phone: formatPhone(e.target.value) })}
            />
            <div>
              <label style={{
                display: 'block', marginBottom: theme.spacing.sm,
                fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary
              }}>
                Fotoğraf
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoUpload(e, true)}
                style={{
                  width: '100%', padding: theme.spacing.sm,
                  border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                  fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                }}
              />
              {editingDriver.photo && (
                <div style={{ marginTop: theme.spacing.md, textAlign: 'center' }}>
                  <img src={editingDriver.photo} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: theme.borderRadius.md }} />
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Toast Notification */}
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
        onConfirm={() => { confirmAction.onConfirm(); setConfirmAction(prev => ({ ...prev, show: false })); }}
        onCancel={() => setConfirmAction(prev => ({ ...prev, show: false }))}
      />
      <AlertModal
        isOpen={alert.show}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(prev => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default DriversPage;

