import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import { toast } from 'sonner';
import { TourProgram } from '../types';
import { useAuth } from '../context/AuthContext';

const tourTypeLabels: Record<string, string> = {
  'gunluk': 'Günlük',
  'haftalik': 'Haftalık',
  'ozel': 'Özel'
};

function formatDateTR(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

function formatPrice(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatPriceInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function TourProgramsPage() {
  const { hasRole } = useAuth();
  const [programs, setPrograms] = useState<TourProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TourProgram | null>(null);
  const [form, setForm] = useState({
    name: '', type: 'gunluk' as 'gunluk' | 'haftalik' | 'ozel',
    defaultSalePrice: '', defaultCost: '', description: ''
  });
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number | null }>({ show: false, id: null });

  const resetForm = () => setForm({
    name: '', type: 'gunluk', defaultSalePrice: '', defaultCost: '', description: ''
  });

  const loadData = () => {
    api.get('/tour-programs')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPrograms(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = () => {
    if (!form.name) {
      toast.warning('Tur adı zorunludur!');
      return;
    }
    const payload = {
      name: form.name,
      type: form.type,
      defaultSalePrice: Number(form.defaultSalePrice.replace(/\D/g, '')) || 0,
      defaultCost: Number(form.defaultCost.replace(/\D/g, '')) || 0,
      description: form.description
    };
    const apiCall = editing
      ? api.put(`/tour-programs/${editing.id}`, payload)
      : api.post('/tour-programs', payload);
    apiCall.then(() => {
      setShowForm(false);
      setEditing(null);
      resetForm();
      loadData();
      toast.success(editing ? 'Tur programı güncellendi' : 'Tur programı eklendi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const handleDelete = (id: number) => setDeleteConfirm({ show: true, id });

  const confirmDelete = () => {
    if (!deleteConfirm.id) return;
    api.delete(`/tour-programs/${deleteConfirm.id}`)
      .then(() => {
        loadData();
        toast.success('Tur programı silindi');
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
    { key: 'name', title: 'Tur Adı', render: (p: any) => <span style={{ fontWeight: 600 }}>{p.name}</span> },
    {
      key: 'type', title: 'Tip',
      render: (p: any) => (
        <span style={{
          padding: '2px 8px', borderRadius: theme.borderRadius.sm, fontSize: theme.typography.xs,
          background: p.type === 'gunluk' ? `${theme.colors.info}20` : p.type === 'haftalik' ? `${theme.colors.warning}20` : `${theme.colors.primary}20`,
          color: p.type === 'gunluk' ? theme.colors.info : p.type === 'haftalik' ? theme.colors.warning : theme.colors.primary,
          fontWeight: 600
        }}>
          {tourTypeLabels[p.type] || p.type}
        </span>
      )
    },
    {
      key: 'salePrice', title: 'Satış Fiyatı',
      render: (p: any) => <span style={{ fontWeight: 600, color: theme.colors.success }}>{formatPrice(p.defaultSalePrice)} $</span>
    },
    {
      key: 'cost', title: 'Maliyet',
      render: (p: any) => <span style={{ fontWeight: 600, color: theme.colors.danger }}>{formatPrice(p.defaultCost)} $</span>
    },
    {
      key: 'createdAt', title: 'Oluşturulma',
      render: (p: any) => <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>{formatDateTR(p.createdAt)}</span>
    },
    {
      key: 'actions', title: 'İşlemler', width: '120px',
      render: (p: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          {hasRole('SUPER_ADMIN') && (
            <>
          <button
            onClick={() => {
              setEditing(p);
              setForm({
                name: p.name, type: p.type,
                defaultSalePrice: formatPriceInput(p.defaultSalePrice.toString()),
                defaultCost: formatPriceInput(p.defaultCost.toString()),
                description: p.description || ''
              });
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
            onClick={() => handleDelete(p.id)}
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
            📋 Tur Programları Kataloğu
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Önceden tanımlı tur paketlerini oluşturun, düzenleyin ve yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => { setEditing(null); resetForm(); setShowForm(true); }}>
          ➕ Yeni Tur Programı
        </Button>
      </div>

      <Card padding="sm" noPadding>
        <Table columns={columns} data={programs} loading={loading} emptyText="Henüz tur programı eklenmemiş" />
      </Card>

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditing(null); resetForm(); }}
        title={editing ? 'Tur Programı Düzenle' : 'Yeni Tur Programı'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditing(null); resetForm(); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>{editing ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input
            label="Tur Adı *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Örn: Ayder Yaylası Turu"
          />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Tur Tipi *
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as any })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="gunluk">Günlük</option>
              <option value="haftalik">Haftalık</option>
              <option value="ozel">Özel</option>
            </select>
          </div>
          <Input
            label="Varsayılan Satış Fiyatı ($)"
            value={form.defaultSalePrice}
            onChange={(e) => setForm({ ...form, defaultSalePrice: formatPriceInput(e.target.value) })}
            placeholder="0"
          />
          <Input
            label="Tahmini Maliyet ($)"
            value={form.defaultCost}
            onChange={(e) => setForm({ ...form, defaultCost: formatPriceInput(e.target.value) })}
            placeholder="0"
          />
        </div>
        <div style={{ marginTop: theme.spacing.md }}>
          <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
            Tur İçeriği / Programı
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Gün gün veya saat saat program detaylarını girin..."
            rows={6}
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

      <Modal
        isOpen={deleteConfirm.show}
        onClose={() => setDeleteConfirm({ show: false, id: null })}
        title="Tur Programını Sil"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteConfirm({ show: false, id: null })}>İptal</Button>
            <Button variant="danger" onClick={confirmDelete}>Sil</Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textSecondary }}>
          Bu tur programını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
        </p>
      </Modal>

    </div>
  );
}

export default TourProgramsPage;
