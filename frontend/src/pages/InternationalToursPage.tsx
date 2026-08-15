import React, { useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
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
import { formatNumberInput } from '../utils/format';
import { useAuth } from '../context/AuthContext';

function formatDateTR(dateStr: string): string {
  if (!dateStr) return '-';
  if (dateStr.includes('.')) return dateStr;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function InternationalToursPage() {
  const { hasRole } = useAuth();
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTour, setEditingTour] = useState<any>(null);
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });

  const [form, setForm] = useState({
    tourName: '', customerName: '', startDate: '', endDate: '',
    salePrice: '', supplyCost: '', commissionFixed: '', status: 'BEKLEMEDE'
  });

  const loadData = () => {
    api.get('/international-tours')
      .then(res => {
        setTours(Array.isArray(res.data) ? res.data : res.data?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = () => {
    if (!form.tourName || !form.customerName || !form.startDate) {
      toast.warning('Lütfen zorunlu alanları doldurun!');
      return;
    }
    const method = editingTour ? 'put' : 'post';
    const url = editingTour ? `/international-tours/${editingTour.id}` : '/international-tours';
    
    api[method](url, {
      ...form,
      tourName: form.tourName.toUpperCase(),
      customerName: form.customerName.toUpperCase(),
      salePrice: Number(form.salePrice.replace(/\D/g, '')) || 0,
      supplyCost: Number(form.supplyCost.replace(/\D/g, '')) || 0,
      commissionFixed: Number(form.commissionFixed.replace(/\D/g, '')) || 0,
    }).then(() => {
      setShowForm(false);
      setEditingTour(null);
      setForm({
        tourName: '', customerName: '', startDate: '', endDate: '',
        salePrice: '', supplyCost: '', commissionFixed: '', status: 'BEKLEMEDE'
      });
      loadData();
    });
  };

  const handleEdit = (tour: any) => {
    setEditingTour(tour);
    setForm({
      tourName: tour.tourName,
      customerName: tour.customerName,
      startDate: tour.startDate ? tour.startDate.split('T')[0] : '',
      endDate: tour.endDate ? tour.endDate.split('T')[0] : '',
      salePrice: formatTRY(tour.salePrice || 0),
      supplyCost: formatTRY(tour.supplyCost || 0),
      commissionFixed: formatTRY(tour.commissionFixed || 0),
      status: tour.status
    });
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    setConfirmAction({ show: true, title: 'Sil', message: 'Bu turu silmek istediğinizden emin misiniz?', onConfirm: () => {
      setConfirmAction(a => ({ ...a, show: false }));
      api.delete(`/international-tours/${id}`).then(() => loadData());
    }});
  };

  const columns: Column<any>[] = [
    {
      key: 'index', title: '#', width: '60px',
      render: (_: any, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
    {
      key: 'tour', title: 'Tur / Müşteri',
      render: (t: any) => (
        <div>
          <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{t.tourName}</div>
          <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight, marginTop: '2px' }}>{t.customerName}</div>
        </div>
      )
    },
    {
      key: 'dates', title: 'Tarih',
      render: (t: any) => (
        <span style={{ fontSize: theme.typography.small, color: theme.colors.textSecondary }}>
          {formatDateTR(t?.startDate)} - {formatDateTR(t?.endDate)}
        </span>
      )
    },
    {
      key: 'revenue', title: 'Satış',
      render: (t: any) => <span style={{ fontWeight: 600, color: theme.colors.success }}>${formatTRY(Number(t?.salePrice || 0))}</span>
    },
    {
      key: 'cost', title: 'Maliyet',
      render: (t: any) => <span style={{ fontWeight: 600, color: theme.colors.danger }}>${formatTRY(Number(t?.supplyCost || 0))}</span>
    },
    {
      key: 'commission', title: 'Komisyon',
      render: (t: any) => <span style={{ fontWeight: 600, color: theme.colors.warning }}>${formatTRY(Number(t?.commissionFixed || 0))}</span>
    },
    {
      key: 'profit', title: 'Kar',
      render: (t: any) => {
        const profit = (Number(t?.salePrice || 0) - Number(t?.supplyCost || 0) - Number(t?.commissionFixed || 0));
        return <span style={{ fontWeight: 700, color: profit >= 0 ? theme.colors.success : theme.colors.danger }}>${formatTRY(profit)}</span>;
      }
    },
    {
      key: 'status', title: 'Durum',
      render: (t: any) => (
        <StatusBadge
          status={t?.status === 'ONAYLI' ? 'success' : t?.status === 'BEKLEMEDE' ? 'warning' : 'danger'}
          text={t?.status || '-'}
          size="sm"
        />
      )
    },
    {
      key: 'actions', title: 'İşlemler', width: '140px',
      render: (t: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          {hasRole('SUPER_ADMIN') && (
            <>
          <button
            onClick={() => handleEdit(t)}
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
            onClick={() => handleDelete(t.id)}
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            ✈️ Yurt Dışı Tur
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Yurt dışı tur rezervasyonlarını yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => { setEditingTour(null); setShowForm(true); }}>
          ➕ Yeni Tur
        </Button>
      </div>

      <Card padding="sm" noPadding>
        <Table columns={columns} data={tours} loading={loading} emptyText="Tur bulunmuyor" />
      </Card>

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingTour(null); }}
        title={editingTour ? 'Tur Düzenle' : 'Yeni Tur'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditingTour(null); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingTour ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input
            label="Tur Adı *"
            value={form.tourName}
            onChange={(e) => setForm({...form, tourName: e.target.value})}
          />
          <Input
            label="Müşteri Adı *"
            value={form.customerName}
            onChange={(e) => setForm({...form, customerName: e.target.value})}
          />
          <Input
            label="Başlangıç Tarihi *"
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({...form, startDate: e.target.value})}
          />
          <Input
            label="Bitiş Tarihi"
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({...form, endDate: e.target.value})}
          />
          <Input
            label="Satış Fiyatı ($)"
            value={form.salePrice}
            onChange={(e) => setForm({...form, salePrice: formatNumberInput(e.target.value)})}
          />
          <Input
            label="Maliyet ($)"
            value={form.supplyCost}
            onChange={(e) => setForm({...form, supplyCost: formatNumberInput(e.target.value)})}
          />
          <Input
            label="Komisyon ($)"
            value={form.commissionFixed}
            onChange={(e) => setForm({...form, commissionFixed: formatNumberInput(e.target.value)})}
          />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Durum
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({...form, status: e.target.value})}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="BEKLEMEDE">Beklemede</option>
              <option value="ONAYLI">Onaylı</option>
              <option value="İPTAL">İptal</option>
            </select>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirmAction.show}
        title={confirmAction.title}
        message={confirmAction.message}
        onConfirm={confirmAction.onConfirm}
        onCancel={() => setConfirmAction(a => ({ ...a, show: false }))}
      />
    </div>
  );
}

export default InternationalToursPage;
