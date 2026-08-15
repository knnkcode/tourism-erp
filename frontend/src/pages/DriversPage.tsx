import React, { useState, useEffect } from 'react';
import { Users, Plus, Pencil, Trash2, User, Phone } from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { toast } from 'sonner';
import { Driver } from '../types';
import { useAuth } from '../context/AuthContext';

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

function DriversPage() {
  const { hasRole } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', photo: '' });
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });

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

  const submitDriver = (forceDuplicate = false) => {
    api.post('/drivers', { ...form, name: form.name.toUpperCase(), forceDuplicate: forceDuplicate || undefined })
      .then(() => {
        setShowForm(false);
        setForm({ name: '', phone: '', photo: '' });
        loadDrivers();
        toast.success('Şoför başarıyla eklendi');
      })
      .catch(err => {
        const code = err.response?.data?.code;
        const msg = err.response?.data?.message || err.message;
        if (code === 'NAME_DUPLICATE' || code === 'PHONE_DUPLICATE') {
          setConfirmAction({
            show: true,
            title: 'Onay Gerekli',
            message: msg,
            onConfirm: () => {
              setConfirmAction(prev => ({ ...prev, show: false }));
              submitDriver(true);
            },
          });
        } else {
          toast.error(msg);
        }
      });
  };

  const handleSubmit = () => {
    if (!form.name || !form.phone) {
      toast.warning('Lütfen tüm alanları doldurun!');
      return;
    }
    submitDriver();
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
        toast.success('Şoför başarıyla güncellendi');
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
            toast.success('Şoför başarıyla silindi');
          })
          .catch(err => console.error('Silinemedi:', err));
      }
    });
  };

  const columns: Column<any>[] = [
    {
      key: 'index', title: '#', width: '56px',
      render: (_: any, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '28px', height: '28px', borderRadius: '6px',
          background: '#f1f5f9', fontSize: '12px', fontWeight: 600, color: '#94a3b8'
        }}>{idx + 1}</span>
      )
    },
    {
      key: 'info', title: 'Şoför Bilgileri',
      render: (d: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '10px',
            overflow: 'hidden', border: `2px solid #e2e8f0`, flexShrink: 0,
          }}>
            {d.photo ? (
              <img src={d.photo} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{
                width: '100%', height: '100%', background: '#f1f5f9',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8',
              }}>
                <User size={20} />
              </div>
            )}
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', lineHeight: 1.3 }}>
              {d.name}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Phone size={11} /> {d.phone}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'actions', title: 'İşlemler', width: '140px',
      render: (d: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          {hasRole('SUPER_ADMIN') && (
            <>
          <button
            onClick={() => setEditingDriver(d)}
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
            onClick={() => handleDelete(d.id)}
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
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #1e293b, #334155)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#ffffff',
          }}>
            <Users size={22} />
          </div>
          <div>
            <h1 style={{
              margin: 0, fontSize: '22px', fontWeight: 700,
              color: '#0f172a', letterSpacing: '-0.01em',
            }}>
              Şoför Yönetimi
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748b' }}>
              Tüm şoförleri görüntüleyin ve yönetin
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px', borderRadius: '10px',
            background: '#1e293b', color: '#ffffff',
            border: 'none', fontSize: '14px', fontWeight: 600,
            cursor: 'pointer', fontFamily: "'Inter', sans-serif",
            transition: 'all 0.15s ease',
            boxShadow: '0 1px 3px 0 rgba(0,0,0,0.12)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#0f172a'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#1e293b'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)'; }}
        >
          <Plus size={18} />
          <span>Yeni Şoför Ekle</span>
        </button>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
              display: 'block', marginBottom: '6px',
              fontSize: '13px', fontWeight: 500, color: '#475569'
            }}>
              Fotoğraf
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handlePhotoUpload(e)}
              style={{
                width: '100%', padding: '8px 14px', boxSizing: 'border-box',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
              }}
            />
            {form.photo && (
              <div style={{ marginTop: '12px', textAlign: 'center' }}>
                <img src={form.photo} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px' }} />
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                display: 'block', marginBottom: '6px',
                fontSize: '13px', fontWeight: 500, color: '#475569'
              }}>
                Fotoğraf
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoUpload(e, true)}
                style={{
                  width: '100%', padding: '8px 14px', boxSizing: 'border-box',
                  border: '1px solid #e2e8f0', borderRadius: '8px',
                  fontSize: '14px', fontFamily: "'Inter', sans-serif",
                  color: '#0f172a', backgroundColor: '#ffffff',
                }}
              />
              {editingDriver.photo && (
                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                  <img src={editingDriver.photo} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px' }} />
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={confirmAction.show}
        title={confirmAction.title}
        message={confirmAction.message}
        onConfirm={() => { confirmAction.onConfirm(); setConfirmAction(prev => ({ ...prev, show: false })); }}
        onCancel={() => setConfirmAction(prev => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default DriversPage;
